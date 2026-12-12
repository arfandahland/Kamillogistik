-- Alur PIC (arahan pemilik, 12 Des 2026):
--  1. Kepala Operasional menugaskan manifest ke Driver -> manifest otomatis diserahkan ke PIC (Kontainer/Curah) asal.
--  2. PIC asal menerima, menyortir sesuai surat jalan, lalu menekan Berlayar (manifest berangkat).
--  3. Kapal tiba -> PIC tujuan mencatat tiba, membongkar dengan acuan manifest, resi otomatis masuk gudang tujuan (Kepala gudang).
ALTER TABLE public.manifests ADD COLUMN IF NOT EXISTS pic_diterima_at timestamptz;

CREATE OR REPLACE FUNCTION pg_temp.ganti(p_name text, p_dari text, p_ke text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; d text; o oid;
BEGIN
  SELECT count(*), min(p.oid) INTO n, o FROM pg_proc p WHERE p.proname = p_name AND p.pronamespace = 'public'::regnamespace;
  IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % ditemukan % kali (harus 1).', p_name, n; END IF;
  d := pg_get_functiondef(o);
  IF position(p_ke IN d) > 0 AND position(p_dari IN d) = 0 THEN RETURN; END IF;
  IF position(p_dari IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', p_name, p_dari; END IF;
  EXECUTE replace(d, p_dari, p_ke);
END $$;

-- PIC (DEPO) melihat manifest yang keluar dari atau tiba di cabangnya
SELECT pg_temp.ganti('manifest_visible',
  '(public.my_role() IN (''MITRA_POS'',''DEPO'') AND m.origin_id = public.my_branch())',
  '(public.my_role() = ''MITRA_POS'' AND m.origin_id = public.my_branch()) OR (public.my_role() = ''DEPO'' AND (m.origin_id = public.my_branch() OR m.dest_id = public.my_branch()))');

-- 1. Tugaskan driver -> otomatis serahkan ke PIC yang cocok
SELECT pg_temp.ganti('ops_tugaskan_driver',
  E'  PERFORM public.log_audit(''ops_tugaskan_driver'', ''manifests'', m.id, NULL, jsonb_build_object(''driver'', p_driver));',
  E'  IF m.pic_user_id IS NULL THEN\n    DECLARE pic uuid;\n    BEGIN\n      SELECT u.id INTO pic FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id\n        WHERE ep.role = ''DEPO'' AND u.status = ''ACTIVE'' AND ep.branch_id = m.origin_id AND (m.sj_tujuan IS NULL OR ep.depo_jenis = m.sj_tujuan)\n        ORDER BY u.full_name LIMIT 1;\n      IF pic IS NOT NULL THEN\n        UPDATE public.manifests SET pic_user_id = pic, pic_diserahkan_at = now(), pic_diserahkan_oleh = auth.uid(), pic_diterima_at = NULL WHERE id = m.id;\n      END IF;\n    END;\n  END IF;\n  PERFORM public.log_audit(''ops_tugaskan_driver'', ''manifests'', m.id, NULL, jsonb_build_object(''driver'', p_driver));');

-- Daftar manifest PIC: sertakan status terima
CREATE OR REPLACE FUNCTION public.pic_manifest_saya() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','DEPO']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object(
      'id', m.id, 'kode', coalesce(m.code, left(m.id::text, 8)), 'moda', m.mode, 'tujuanSj', m.sj_tujuan, 'status', m.status,
      'tujuan', db.name, 'resi', (SELECT count(*) FROM public.shipments s WHERE s.manifest_id = m.id), 'at', m.pic_diserahkan_at, 'diterima', m.pic_diterima_at) ORDER BY m.pic_diserahkan_at DESC)
    FROM public.manifests m LEFT JOIN public.branches_partners db ON db.id = m.dest_id
    WHERE m.pic_user_id = auth.uid() AND m.status IN ('SEALED','IN_TRANSIT','ARRIVED')), '[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.pic_manifest_saya() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pic_manifest_saya() TO authenticated;

-- 2. PIC asal menerima manifest dari Driver (mulai menyortir)
CREATE OR REPLACE FUNCTION public.pic_terima_manifest(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests;
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.pic_user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Manifest ini tidak diserahkan kepada Anda.'; END IF;
  IF m.status <> 'SEALED' THEN RAISE EXCEPTION 'Manifest ini tidak lagi menunggu diterima. Status sekarang %.', m.status; END IF;
  UPDATE public.manifests SET pic_diterima_at = coalesce(pic_diterima_at, now()), updated_at = now() WHERE id = p_id;
  PERFORM public.log_audit('pic_terima_manifest', 'manifests', p_id, NULL, '{}'::jsonb);
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.pic_terima_manifest(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pic_terima_manifest(uuid) TO authenticated;

-- 2b. Berlayar: PIC asal boleh memberangkatkan manifest yang sudah ia terima
SELECT pg_temp.ganti('manifest_depart', 'require_role(ARRAY[''KEPALA_OPS'',''MV''])', 'require_role(ARRAY[''KEPALA_OPS'',''MV'',''DEPO''])');
SELECT pg_temp.ganti('manifest_depart',
  E'  IF m.pending_to_user IS NOT NULL THEN RAISE EXCEPTION ''Manifest masih menunggu konfirmasi terima dari',
  E'  IF r = ''DEPO'' AND (m.pic_user_id IS DISTINCT FROM auth.uid() OR m.pic_diterima_at IS NULL) THEN RAISE EXCEPTION ''Terima manifest dari Driver dulu (sortir sesuai surat jalan), baru tekan Berlayar.''; END IF;\n  IF m.pending_to_user IS NOT NULL THEN RAISE EXCEPTION ''Manifest masih menunggu konfirmasi terima dari');

-- 3. Tiba dan bongkar oleh PIC cabang tujuan
SELECT pg_temp.ganti('manifest_arrive', 'require_role(ARRAY[''HUB_MANAGER'',''CONTAINER_DRIVER'',''DRIVER''])', 'require_role(ARRAY[''HUB_MANAGER'',''CONTAINER_DRIVER'',''DRIVER'',''DEPO''])');
SELECT pg_temp.ganti('manifest_arrive',
  E'  IF r IN (''CONTAINER_DRIVER'',''DRIVER'') AND m.holder_user_id',
  E'  IF r = ''DEPO'' AND m.dest_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION ''Manifest ini bukan menuju cabang Anda.''; END IF;\n  IF r IN (''CONTAINER_DRIVER'',''DRIVER'') AND m.holder_user_id');
SELECT pg_temp.ganti('manifest_scan_unload', 'require_role(ARRAY[''HUB_MANAGER'',''WAREHOUSE''])', 'require_role(ARRAY[''HUB_MANAGER'',''WAREHOUSE'',''DEPO''])');
SELECT pg_temp.ganti('manifest_accept_all', 'require_role(ARRAY[''HUB_MANAGER'',''WAREHOUSE''])', 'require_role(ARRAY[''HUB_MANAGER'',''WAREHOUSE'',''DEPO''])');
SELECT pg_temp.ganti('manifest_finish_unload', 'require_role(ARRAY[''HUB_MANAGER'',''WAREHOUSE''])', 'require_role(ARRAY[''HUB_MANAGER'',''WAREHOUSE'',''DEPO''])');
-- Setelah dibongkar PIC, barang tercatat di gudang tujuan (pemegang: Kepala gudang tujuan)
SELECT pg_temp.ganti('manifest_finish_unload',
  'UPDATE public.shipments SET status = ''AT_DEST_HUB'', current_holder_user_id = auth.uid() WHERE id = s.id;',
  'UPDATE public.shipments SET status = ''AT_DEST_HUB'', current_holder_user_id = CASE WHEN r = ''DEPO'' THEN coalesce((SELECT u.id FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id WHERE ep.role = ''HUB_MANAGER'' AND u.status = ''ACTIVE'' AND ep.branch_id = m.dest_id ORDER BY u.full_name LIMIT 1), auth.uid()) ELSE auth.uid() END WHERE id = s.id;');

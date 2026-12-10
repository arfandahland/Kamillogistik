-- 123: Alur peran baru (arahan pemilik, 10 Des 2026).
--  (1) Kasir hanya MELIHAT hasil timbang; yang menginput berat/ukuran adalah Kepala gudang (dari catatan manual staf).
--  (2) Peran Kepala Operasional (KEPALA_OPS): memilih dan menyerahkan manifest siap kirim ke PIC (Admin Depo, jalur Kontainer atau Curah).
--  (3) Pelanggan tetap membawa marketing-nya: pencarian pelanggan di Kasir mengembalikan marketing terakhir yang menangani pelanggan itu.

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

-- (1) Kasir tidak lagi menginput timbangan
SELECT pg_temp.ganti('measure_shipment', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''MITRA_POS'']', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'']');
SELECT pg_temp.ganti('measure_item', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''DEPO'',''MITRA_POS'']', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''DEPO'']');
SELECT pg_temp.ganti('measure_items_bulk', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''DEPO'',''MITRA_POS'']', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''DEPO'']');
SELECT pg_temp.ganti('item_for_weighing', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''DEPO'',''MITRA_POS'']', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''DEPO'']');

-- (2) Peran Kepala Operasional
ALTER TABLE public.employee_profiles DROP CONSTRAINT IF EXISTS employee_profiles_role_chk;
ALTER TABLE public.employee_profiles ADD CONSTRAINT employee_profiles_role_chk CHECK (role IN ('SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DRIVER','WAREHOUSE','CONTAINER_DRIVER','HRD','KONTEN','FINANCE','FINANCE_CABANG','KEPALA_CABANG','CS_SALES','MV','MV_MASTER','DEPO','DISPATCHER','MARKETING','KEPALA_OPS'));
ALTER TABLE public.staff_invites DROP CONSTRAINT IF EXISTS staff_invites_role_chk;
ALTER TABLE public.staff_invites ADD CONSTRAINT staff_invites_role_chk CHECK (role IN ('SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DRIVER','WAREHOUSE','CONTAINER_DRIVER','HRD','KONTEN','FINANCE','FINANCE_CABANG','KEPALA_CABANG','CS_SALES','MV','MV_MASTER','DEPO','DISPATCHER','MARKETING','KEPALA_OPS'));
SELECT pg_temp.ganti('owner_create_staff', '''KEPALA_CABANG'',''MARKETING'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''', '''KEPALA_CABANG'',''MARKETING'',''KEPALA_OPS'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''');
SELECT pg_temp.ganti('owner_update_staff', '''KEPALA_CABANG'',''MARKETING'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''', '''KEPALA_CABANG'',''MARKETING'',''KEPALA_OPS'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''');

ALTER TABLE public.manifests ADD COLUMN IF NOT EXISTS pic_user_id uuid REFERENCES public.users(id);
ALTER TABLE public.manifests ADD COLUMN IF NOT EXISTS pic_diserahkan_at timestamptz;
ALTER TABLE public.manifests ADD COLUMN IF NOT EXISTS pic_diserahkan_oleh uuid REFERENCES public.users(id);
CREATE INDEX IF NOT EXISTS manifests_pic_idx ON public.manifests (pic_user_id, pic_diserahkan_at DESC) WHERE pic_user_id IS NOT NULL;

-- Daftar tugas Kepala Operasional: manifest siap kirim (disegel) di cabangnya yang belum diserahkan ke PIC.
-- PIC yang cocok dipilih OTOMATIS: PIC aktif di cabang yang sama dengan jalur (Kontainer/Curah) sama dengan tujuan surat jalan manifest.
CREATE OR REPLACE FUNCTION public.ops_tugas_serah() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','KEPALA_OPS']);
  b := public.my_branch();
  RETURN jsonb_build_object(
    'menunggu', coalesce((SELECT jsonb_agg(jsonb_build_object(
        'id', m.id, 'kode', coalesce(m.code, left(m.id::text, 8)), 'moda', m.mode, 'tujuanSj', m.sj_tujuan,
        'asal', ob.name, 'tujuan', db.name, 'resi', (SELECT count(*) FROM public.shipments s WHERE s.manifest_id = m.id),
        'sealedAt', m.sealed_at,
        'picId', pic.user_id, 'picNama', pic.full_name)
        ORDER BY m.sealed_at NULLS LAST, m.created_at)
      FROM public.manifests m
      LEFT JOIN public.branches_partners ob ON ob.id = m.origin_id
      LEFT JOIN public.branches_partners db ON db.id = m.dest_id
      LEFT JOIN LATERAL (
        SELECT u.id AS user_id, u.full_name FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id
        WHERE ep.role = 'DEPO' AND u.status = 'ACTIVE' AND (b IS NULL OR ep.branch_id = m.origin_id)
          AND (m.sj_tujuan IS NULL OR ep.depo_jenis = m.sj_tujuan)
        ORDER BY u.full_name LIMIT 1) pic ON true
      WHERE m.type = 'MASTER' AND m.status = 'SEALED' AND m.pic_user_id IS NULL
        AND (b IS NULL OR m.origin_id = b)), '[]'::jsonb),
    'diserahkan', coalesce((SELECT jsonb_agg(jsonb_build_object(
        'id', m.id, 'kode', coalesce(m.code, left(m.id::text, 8)), 'moda', m.mode, 'tujuanSj', m.sj_tujuan,
        'tujuan', db.name, 'picNama', pu.full_name, 'at', m.pic_diserahkan_at) ORDER BY m.pic_diserahkan_at DESC)
      FROM (SELECT * FROM public.manifests WHERE pic_user_id IS NOT NULL AND (b IS NULL OR origin_id = b) ORDER BY pic_diserahkan_at DESC NULLS LAST LIMIT 20) m
      LEFT JOIN public.branches_partners db ON db.id = m.dest_id
      LEFT JOIN public.users pu ON pu.id = m.pic_user_id), '[]'::jsonb));
END $$;

-- Serahkan manifest ke PIC. Tanpa p_pic: sistem memilih PIC yang cocok (otomatis).
CREATE OR REPLACE FUNCTION public.ops_serah_manifest(p_manifest uuid, p_pic uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; b uuid := public.my_branch(); pic uuid := p_pic; nama text;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','KEPALA_OPS']);
  SELECT * INTO m FROM public.manifests WHERE id = p_manifest FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Manifest tidak ditemukan.'; END IF;
  IF b IS NOT NULL AND m.origin_id IS DISTINCT FROM b THEN RAISE EXCEPTION 'Manifest ini bukan dari cabang Anda.'; END IF;
  IF m.status <> 'SEALED' THEN RAISE EXCEPTION 'Hanya manifest yang sudah disegel yang bisa diserahkan.'; END IF;
  IF m.pic_user_id IS NOT NULL THEN RAISE EXCEPTION 'Manifest ini sudah diserahkan ke PIC.'; END IF;
  IF pic IS NULL THEN
    SELECT u.id INTO pic FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id
      WHERE ep.role = 'DEPO' AND u.status = 'ACTIVE' AND (b IS NULL OR ep.branch_id = m.origin_id)
        AND (m.sj_tujuan IS NULL OR ep.depo_jenis = m.sj_tujuan)
      ORDER BY u.full_name LIMIT 1;
    IF pic IS NULL THEN RAISE EXCEPTION 'Belum ada PIC yang cocok di cabang ini. Minta Super Admin menambahkan akun PIC untuk jalur ini.'; END IF;
  END IF;
  SELECT u.full_name INTO nama FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id WHERE ep.role = 'DEPO' AND u.id = pic;
  IF nama IS NULL THEN RAISE EXCEPTION 'PIC tidak ditemukan.'; END IF;
  UPDATE public.manifests SET pic_user_id = pic, pic_diserahkan_at = now(), pic_diserahkan_oleh = auth.uid(), updated_at = now() WHERE id = m.id;
  PERFORM public.log_audit('ops_serah_manifest', 'manifests', m.id, NULL, jsonb_build_object('pic', pic));
  RETURN jsonb_build_object('ok', true, 'picNama', nama, 'kode', coalesce(m.code, left(m.id::text, 8)));
END $$;

-- Manifest yang diserahkan kepada PIC yang sedang masuk
CREATE OR REPLACE FUNCTION public.pic_manifest_saya() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','DEPO']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object(
      'id', m.id, 'kode', coalesce(m.code, left(m.id::text, 8)), 'moda', m.mode, 'tujuanSj', m.sj_tujuan, 'status', m.status,
      'tujuan', db.name, 'resi', (SELECT count(*) FROM public.shipments s WHERE s.manifest_id = m.id), 'at', m.pic_diserahkan_at) ORDER BY m.pic_diserahkan_at DESC)
    FROM public.manifests m LEFT JOIN public.branches_partners db ON db.id = m.dest_id
    WHERE m.pic_user_id = auth.uid() AND m.status IN ('SEALED','IN_TRANSIT','ARRIVED')), '[]'::jsonb);
END $$;

REVOKE ALL ON FUNCTION public.ops_tugas_serah() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.ops_serah_manifest(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pic_manifest_saya() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ops_tugas_serah() TO authenticated;
GRANT EXECUTE ON FUNCTION public.ops_serah_manifest(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pic_manifest_saya() TO authenticated;

-- (3) Pelanggan tetap membawa marketing-nya
CREATE OR REPLACE FUNCTION public.kasir_pelanggan_cari(p_q text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
DECLARE b uuid := public.my_branch(); q text := btrim(coalesce(p_q, ''));
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  IF length(q) < 2 THEN RETURN '[]'::jsonb; END IF;
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.resi DESC, x.nama) FROM (
    SELECT s.sender_name AS nama, max(s.sender_phone) AS hp, count(*) AS resi, max(s.created_at) AS terakhir,
           (array_agg(s.receiver_name ORDER BY s.created_at DESC))[1] AS "penerima", (array_agg(s.receiver_phone ORDER BY s.created_at DESC))[1] AS "hpPenerima",
           (array_agg(s.receiver_address ORDER BY s.created_at DESC))[1] AS "alamatPenerima",
           (array_agg(s.marketing_user_id ORDER BY s.created_at DESC) FILTER (WHERE s.marketing_user_id IS NOT NULL))[1] AS "marketingId"
    FROM public.shipments s WHERE s.origin_id = b AND (s.sender_name ILIKE '%' || q || '%' OR s.sender_phone ILIKE '%' || q || '%')
    GROUP BY s.sender_name ORDER BY count(*) DESC LIMIT 8) x), '[]'::jsonb);
END $$;

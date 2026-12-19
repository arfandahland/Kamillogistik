-- Tahap 2a alur depo (arahan pemilik, 18-19 Des 2026): kunci kontainer oleh PIC Kontainer.
-- Sebelum Berlayar, PIC asal wajib mengisi nomor kontainer dan nomor segel asli (foto segel opsional) lalu mengunci.
-- Setelah dikunci, Kasir tidak bisa membuka segel manifest. Hanya PIC yang bisa membuka kunci, wajib alasan, tercatat di audit.
-- Status kunci disimpan di moda_detail (kunciAt, kunciOleh, segelFoto) supaya manifest_get tidak perlu diubah.
CREATE OR REPLACE FUNCTION public.pic_kunci_kontainer(p_id uuid, p_kontainer text, p_segel text, p_foto text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; k text := upper(btrim(coalesce(p_kontainer, ''))); sg text := btrim(coalesce(p_segel, ''));
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.pic_user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Manifest ini tidak diserahkan kepada Anda.'; END IF;
  IF m.mode <> 'LAUT' OR m.sj_tujuan IS DISTINCT FROM 'KONTAINER' THEN RAISE EXCEPTION 'Kunci kontainer hanya untuk manifest kapal kontainer.'; END IF;
  IF m.status <> 'SEALED' OR m.pic_diterima_at IS NULL THEN RAISE EXCEPTION 'Terima manifest dari Driver dulu, dan kunci hanya sebelum berlayar.'; END IF;
  IF coalesce(m.moda_detail->>'kunciAt', '') <> '' THEN RAISE EXCEPTION 'Kontainer sudah dikunci. Buka kunci dulu (wajib alasan) bila isinya perlu dikoreksi.'; END IF;
  IF length(k) < 4 OR length(k) > 20 THEN RAISE EXCEPTION 'Isi nomor kontainer (4 sampai 20 karakter).'; END IF;
  IF length(sg) < 3 OR length(sg) > 40 OR upper(sg) LIKE 'AUTO-%' THEN RAISE EXCEPTION 'Isi nomor segel asli kontainer (bukan nomor otomatis).'; END IF;
  IF p_foto IS NOT NULL AND (p_foto !~ '^data:image/(jpeg|png|webp);base64,' OR length(p_foto) > 1500000) THEN RAISE EXCEPTION 'Foto segel tidak valid atau terlalu besar.'; END IF;
  UPDATE public.manifests SET container_no = k, seal_no = sg,
    moda_detail = coalesce(moda_detail, '{}'::jsonb) || jsonb_build_object('kunciAt', now(), 'kunciOleh', (SELECT full_name FROM public.users WHERE id = auth.uid()))
                  || CASE WHEN p_foto IS NOT NULL THEN jsonb_build_object('segelFoto', p_foto) ELSE '{}'::jsonb END
   WHERE id = p_id;
  PERFORM public.log_audit('pic_kunci_kontainer', 'manifests', p_id, NULL, jsonb_build_object('kontainer', k, 'segel', sg, 'foto', p_foto IS NOT NULL));
  RETURN jsonb_build_object('terkunci', true, 'kontainer', k, 'segel', sg);
END $$;
REVOKE ALL ON FUNCTION public.pic_kunci_kontainer(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pic_kunci_kontainer(uuid, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.pic_buka_kunci(p_id uuid, p_alasan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; al text := btrim(coalesce(p_alasan, ''));
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.pic_user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Hanya PIC Kontainer yang memegang manifest ini yang boleh membuka kunci.'; END IF;
  IF m.status <> 'SEALED' THEN RAISE EXCEPTION 'Kunci tidak bisa dibuka setelah kapal berangkat.'; END IF;
  IF coalesce(m.moda_detail->>'kunciAt', '') = '' THEN RAISE EXCEPTION 'Kontainer belum dikunci.'; END IF;
  IF length(al) < 10 THEN RAISE EXCEPTION 'Tulis alasan membuka kunci (minimal 10 huruf).'; END IF;
  UPDATE public.manifests SET moda_detail = coalesce(moda_detail, '{}'::jsonb) - 'kunciAt' - 'kunciOleh' - 'segelFoto' WHERE id = p_id;
  PERFORM public.log_audit('pic_buka_kunci', 'manifests', p_id, jsonb_build_object('kontainer', m.container_no, 'segel', m.seal_no), jsonb_build_object('alasan', al));
  RETURN jsonb_build_object('terkunci', false);
END $$;
REVOKE ALL ON FUNCTION public.pic_buka_kunci(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pic_buka_kunci(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION pg_temp.ganti(p_name text, p_args text, p_dari text, p_ke text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text; o oid;
BEGIN
  o := (p_name || '(' || p_args || ')')::regprocedure::oid;
  d := pg_get_functiondef(o);
  IF position(p_ke IN d) > 0 THEN RETURN; END IF;
  IF position(p_dari IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', p_name, p_dari; END IF;
  EXECUTE replace(d, p_dari, p_ke);
END $$;
-- Berlayar/berangkat: manifest kapal kontainer yang sudah dipegang PIC wajib dikunci dulu.
SELECT pg_temp.ganti('public.manifest_depart', 'uuid,text,timestamptz,timestamptz,boolean',
  E'  IF m.pending_to_user IS NOT NULL THEN RAISE EXCEPTION ''Manifest masih menunggu',
  E'  IF m.mode = ''LAUT'' AND m.sj_tujuan = ''KONTAINER'' AND m.pic_diterima_at IS NOT NULL AND coalesce(m.moda_detail->>''kunciAt'', '''') = '''' THEN RAISE EXCEPTION ''Kunci kontainer dulu: isi nomor kontainer dan nomor segel asli, lalu tekan Kunci kontainer.''; END IF;\n  IF m.pending_to_user IS NOT NULL THEN RAISE EXCEPTION ''Manifest masih menunggu');
-- Kasir tidak bisa membuka segel manifest yang kontainernya sudah dikunci PIC.
SELECT pg_temp.ganti('public.manifest_unseal', 'uuid',
  E'  IF m.departed_at IS NOT NULL THEN RAISE EXCEPTION ''Manifest sudah berangkat, segelnya tidak bisa dibuka.''; END IF;',
  E'  IF m.departed_at IS NOT NULL THEN RAISE EXCEPTION ''Manifest sudah berangkat, segelnya tidak bisa dibuka.''; END IF;\n  IF coalesce(m.moda_detail->>''kunciAt'', '''') <> '''' THEN RAISE EXCEPTION ''Kontainer sudah dikunci PIC. Minta PIC membuka kunci dulu (wajib alasan).''; END IF;');

-- Perbaikan migrasi 174: daftar barang asing salah menyebut tabel cabang (public.branches). Tabel yang benar: branches_partners.
CREATE OR REPLACE FUNCTION public.ops_asing_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','KEPALA_OPS']);
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'kode', a.kode, 'resi', a.resi_no, 'manifestLain', a.manifest_lain,
    'manifestId', a.manifest_id, 'manifest', m.code, 'cabang', b.name, 'pemindai', u.full_name, 'at', a.created_at) ORDER BY a.created_at DESC), '[]'::jsonb)
    FROM public.barang_asing a JOIN public.manifests m ON m.id = a.manifest_id
    LEFT JOIN public.branches_partners b ON b.id = a.branch_id LEFT JOIN public.users u ON u.id = a.scanned_by WHERE a.status = 'TERBUKA');
END $$;

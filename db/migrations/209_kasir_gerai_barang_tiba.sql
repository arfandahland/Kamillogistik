-- 209 (arahan pemilik, 22 Des 2026): satu akun gerai (Kasir/MITRA_POS) mengelola semua di gerainya.
-- Tahap 2, barang tiba: Kasir gerai boleh menerima, menimbang, bongkar manifest, menempatkan, QC, dan menyelesaikan
-- selisih barang yang tiba di gerainya, sama seperti Kepala Gudang. Batas cabang tetap my_branch() (tiap fungsi sudah memeriksanya).
-- Penimbangan resmi (measure_*, timbang_kelompok_resi) TIDAK dibuka untuk Kasir: berat tagih tetap dari gudang asal (aturan 158/192), Kasir hanya memperbaiki lewat kasir_ubah_timbang_koli.
-- Peran yang sudah ada tidak dicabut. Pola penambahan: MITRA_POS masuk ke daftar require_role pertama fungsi.
CREATE OR REPLACE FUNCTION pg_temp._gerai2(n text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text; d2 text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF d IS NULL THEN RAISE EXCEPTION 'fungsi % tidak ada', n; END IF;
  IF d !~ 'require_role\(ARRAY\[[^]]*''HUB_MANAGER''' THEN RAISE EXCEPTION 'pola require_role HUB_MANAGER tidak ada di %', n; END IF;
  IF d ~ 'require_role\(ARRAY\[[^]]*''MITRA_POS''' THEN RETURN; END IF;
  d2 := regexp_replace(d, 'require_role\(ARRAY\[([^]]*)\]', 'require_role(ARRAY[\1,''MITRA_POS'']');
  IF d2 = d THEN RAISE EXCEPTION 'tidak ada yang berubah di %', n; END IF;
  EXECUTE d2;
END $$;

SELECT pg_temp._gerai2(n) FROM unnest(ARRAY[
  'gudang_masuk','gudang_papan','gudang_stok','gudang_tempatkan','gudang_qc',
  'gudang_asal_antrean','gudang_asal_ambil','gudang_asal_proses',
  'manifest_arrive','manifest_scan_unload','manifest_finish_unload','manifest_unload_resi','manifest_accept_all',
  'manifest_koli_ditemukan','manifest_gudang_scan','manifest_gudang_status','manifest_gudang_terima',
  'manifest_resolve_discrepancy','issue_resolve',
  'hub_stok_belum_siap','handover_bulk']) n;

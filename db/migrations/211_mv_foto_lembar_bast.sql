-- 211 (permintaan pemilik, 22 Des 2026): barang yang diteruskan lewat Makassar ke vendor PKS dikendalikan MV.
-- MV menerima BAST dan surat jalan dari vendor, jadi MV boleh mengunggah dan melihat foto lembar BAST bertanda tangan
-- untuk resi yang ia alokasikan (cabang MV memegang alokasi resi itu, atau resi asal cabangnya). Tanpa ini, lembar BAST resi
-- vendor tidak bisa difoto siapa pun di tujuan dan Finance (cek SJ dan BAST) menganggapnya belum ada.
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan di % : %', n, left(a, 70); END IF;
  EXECUTE replace(d, a, b);
END $$;

SELECT pg_temp._ganti('_lembar_akses', $a$    IF r = 'SUPER_ADMIN' THEN ok := true;$a$,
$b$    IF r = 'SUPER_ADMIN' THEN ok := true;
    ELSIF r = 'MV' THEN
      ok := b IS NOT NULL AND (s.origin_id = b OR EXISTS (SELECT 1 FROM public.shipment_allocations a WHERE a.shipment_id = s.id AND a.branch_id = b));$b$);
SELECT pg_temp._ganti('pod_lembar_simpan', $a$ARRAY['MITRA_POS','HUB_MANAGER','SUPER_ADMIN']$a$, $b$ARRAY['MITRA_POS','HUB_MANAGER','MV','SUPER_ADMIN']$b$);
SELECT pg_temp._ganti('pod_lembar_info', $a$ARRAY['MITRA_POS','HUB_MANAGER','SUPER_ADMIN','OWNER'$a$, $b$ARRAY['MITRA_POS','HUB_MANAGER','MV','SUPER_ADMIN','OWNER'$b$);
SELECT pg_temp._ganti('pod_lembar_foto', $a$ARRAY['MITRA_POS','HUB_MANAGER','SUPER_ADMIN','OWNER'$a$, $b$ARRAY['MITRA_POS','HUB_MANAGER','MV','SUPER_ADMIN','OWNER'$b$);

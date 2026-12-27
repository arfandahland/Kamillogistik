-- 226: keputusan pemilik: hasil QC "rusak" wajib disertai foto kerusakan, di gudang asal maupun gudang tujuan.
CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;

SELECT pg_temp._ganti('gudang_asal_proses',
  $a$kondisi := CASE p_qc WHEN 'LOLOS'$a$,
  $b$IF p_qc = 'RUSAK' AND NOT EXISTS (SELECT 1 FROM public.shipment_item_photos f WHERE f.shipment_id = s.id AND f.catatan LIKE 'Kerusakan (asal)%') THEN
    RAISE EXCEPTION 'Barang rusak wajib difoto. Ambil foto kerusakannya dulu.'; END IF;
  kondisi := CASE p_qc WHEN 'LOLOS'$b$);

SELECT pg_temp._ganti('gudang_qc',
  $a$UPDATE public.shipments SET qc_status = p_hasil$a$,
  $b$IF p_hasil = 'RUSAK' AND NOT EXISTS (SELECT 1 FROM public.shipment_item_photos f WHERE f.shipment_id = p_id AND f.catatan LIKE 'Kerusakan (tujuan)%') THEN
    RAISE EXCEPTION 'Barang rusak wajib difoto. Ambil foto kerusakannya dulu.'; END IF;
  UPDATE public.shipments SET qc_status = p_hasil$b$);

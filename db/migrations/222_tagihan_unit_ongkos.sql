-- 222: tagihan per unit (221) belum menyimpan kunci 'ongkos' sehingga halaman Serah terima gagal dibuka. Tambahkan untuk data lama dan baru.
UPDATE public.shipments SET extra = jsonb_set(extra, '{tagihanKasir,ongkos}', to_jsonb(((extra->'tagihanKasir'->>'qty')::bigint * (extra->'tagihanKasir'->>'tarif')::bigint)))
 WHERE extra->'tagihanKasir'->>'satuan' = 'UNIT' AND extra->'tagihanKasir'->'ongkos' IS NULL;
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan di % : %', n, left(a, 70); END IF;
  EXECUTE replace(d, a, b);
END $$;
SELECT pg_temp._ganti('resi_set_tagihan_unit', $a$'tarif', p_harga, 'beratManual', false,$a$, $b$'tarif', p_harga, 'ongkos', freight, 'beratManual', false,$b$);

-- 219: perbaikan 216. Alias "l" bentrok dengan variabel fungsi kasir_ubah_timbang_koli sehingga hitung ulang tagihan Kasir error. Diganti alias "ln".
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan di % : %', n, left(a, 70); END IF;
  EXECUTE replace(d, a, b);
END $$;
SELECT pg_temp._ganti('kasir_ubah_timbang_koli',
  $a$jsonb_build_object('label', l->>'label', 'amount', (l->>'amount')::bigint)) FROM jsonb_array_elements(coalesce(tk->'lines', '[]'::jsonb)) l WHERE (l->>'amount') ~ '^[0-9]+$')$a$,
  $b$jsonb_build_object('label', ln->>'label', 'amount', (ln->>'amount')::bigint)) FROM jsonb_array_elements(coalesce(tk->'lines', '[]'::jsonb)) ln WHERE (ln->>'amount') ~ '^[0-9]+$')$b$);

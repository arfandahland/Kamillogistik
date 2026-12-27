-- 225: keputusan pemilik: yang memilih armada Kamil atau divisi MV saat sortir adalah Kepala Gudang (bukan Kasir).
CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;
SELECT pg_temp._ganti(n, $a$require_role(ARRAY['HUB_MANAGER','MITRA_POS','SUPER_ADMIN'])$a$, $b$require_role(ARRAY['HUB_MANAGER','SUPER_ADMIN'])$b$)
FROM unnest(ARRAY['sortir_list','sortir_kirim','sortir_batal']) n;

-- 250 (keputusan pemilik 28 Des 2026): Driver hanya melihat resi baru yang perlu dijemput (belum ditugaskan atau
-- ditugaskan kepadanya), bukan resi antar-sendiri beserta nama dan nomor HP pelanggan.
CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;
SELECT pg_temp._ganti('can_see', $a$s.status = 'CREATED' AND s.origin_id = public.my_branch())$a$,
  $b$s.status = 'CREATED' AND s.origin_id = public.my_branch() AND s.pickup_type = 'PICKUP' AND (s.pickup_driver_id IS NULL OR s.pickup_driver_id = auth.uid()))$b$);
SELECT pg_temp._ganti('staff_list_shipments', $a$(r = 'DRIVER' AND s.status = 'CREATED' AND s.origin_id = b)$a$,
  $b$(r = 'DRIVER' AND s.status = 'CREATED' AND s.origin_id = b AND s.pickup_type = 'PICKUP' AND (s.pickup_driver_id IS NULL OR s.pickup_driver_id = me))$b$);

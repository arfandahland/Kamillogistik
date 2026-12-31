-- 260: halaman lacak publik tahu bila kiriman diantar mitra vendor atau tujuannya kota tanpa cabang,
-- supaya kalimatnya tidak menyebut "kurir kami", tanda tangan, atau bongkar di gudang tujuan.
CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;
SELECT pg_temp._ganti('public_track_extra', $a$'podPhoto', NULL::text,$a$, $b$'podPhoto', NULL::text,
    'tanpaCabang', coalesce((SELECT b.tanpa_gerai FROM public.branches_partners b WHERE b.id = coalesce(s.final_dest_id, s.dest_id)), false),
    'vendor', coalesce((SELECT NOT al.internal_fleet FROM public.shipment_allocations al WHERE al.shipment_id = s.id ORDER BY al.leg_no DESC LIMIT 1), false),$b$);

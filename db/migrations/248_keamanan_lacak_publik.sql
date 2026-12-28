-- 248: nomor resi berurutan bisa ditebak dan fungsi publik bisa dipanggil langsung (kunci publishable ada di repo).
-- Nama penerima disamarkan di database, foto serah terima hanya keluar setelah 4 angka terakhir nomor HP cocok,
-- dan tebakan nomor HP dikunci 15 menit setelah 5 kali salah per resi (juga untuk penilaian bintang).

CREATE FUNCTION public._samar_nama(p text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT CASE WHEN p IS NULL THEN NULL ELSE coalesce((SELECT string_agg(CASE WHEN i = 1 THEN w ELSE upper(left(w, 1)) || '.' END, ' ' ORDER BY i)
    FROM regexp_split_to_table(btrim(p), '\s+') WITH ORDINALITY t(w, i)), '') END;
$$;

-- NULL bila cocok; selain itu pesan untuk pelanggan. Tidak memakai RAISE supaya hitungan salah tidak ikut dibatalkan.
CREATE FUNCTION public._cek_hp_resi(p_shipment uuid, p_tail text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE k text := md5('hp|' || p_shipment::text); t text := regexp_replace(coalesce(p_tail, ''), '\D', '', 'g'); s public.shipments;
BEGIN
  IF public.login_guard_check(k) > 0 THEN RETURN 'Terlalu banyak angka yang salah untuk resi ini. Coba lagi sekitar 15 menit lagi.'; END IF;
  IF length(t) <> 4 THEN RETURN 'Isi 4 angka terakhir nomor HP pengirim atau penerima.'; END IF;
  SELECT * INTO s FROM public.shipments WHERE id = p_shipment;
  IF t IN (right(regexp_replace(coalesce(s.sender_phone, ''), '\D', '', 'g'), 4), right(regexp_replace(coalesce(s.receiver_phone, ''), '\D', '', 'g'), 4)) THEN RETURN NULL; END IF;
  PERFORM public.login_guard_fail(k, 5);
  RETURN 'Nomor HP tidak cocok dengan data resi.';
END $$;
REVOKE ALL ON FUNCTION public._cek_hp_resi(uuid, text) FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.public_bukti_terima(p_resi text, p_phone_tail text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; pesan text;
BEGIN
  IF p_resi IS NULL OR length(p_resi) > 60 THEN RETURN jsonb_build_object('ok', false, 'pesan', 'Resi tidak ditemukan.'); END IF;
  SELECT * INTO s FROM public.shipments WHERE resi_no = upper(btrim(p_resi)) AND status = 'DELIVERED';
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'pesan', 'Resi tidak ditemukan.'); END IF;
  pesan := public._cek_hp_resi(s.id, p_phone_tail);
  IF pesan IS NOT NULL THEN RETURN jsonb_build_object('ok', false, 'pesan', pesan); END IF;
  RETURN jsonb_build_object('ok', true, 'foto', (SELECT p.photo_url FROM public.proof_of_deliveries p WHERE p.shipment_id = s.id));
END $$;
REVOKE ALL ON FUNCTION public.public_bukti_terima(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_bukti_terima(text, text) TO anon, authenticated;

CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;
SELECT pg_temp._ganti('public_track', $a$'receiverName', p.receiver_name$a$, $b$'receiverName', public._samar_nama(p.receiver_name)$b$);
SELECT pg_temp._ganti('public_track_extra', $a$(SELECT p.photo_url FROM public.proof_of_deliveries p WHERE p.shipment_id = s.id)$a$, $b$NULL::text$b$);
SELECT pg_temp._ganti('public_rate', $a$IF tail NOT IN ($a$, $b$IF public._cek_hp_resi(s.id, p_phone_tail) IS NOT NULL THEN
    RETURN jsonb_build_object('ok', false, 'pesan', CASE WHEN public.login_guard_check(md5('hp|' || s.id::text)) > 0 THEN 'Terlalu banyak angka yang salah untuk resi ini. Coba lagi sekitar 15 menit lagi.' ELSE 'Nomor HP tidak cocok dengan data resi.' END);
  END IF;
  IF tail NOT IN ($b$);

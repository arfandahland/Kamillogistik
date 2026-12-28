\set ON_ERROR_STOP on
DO $$
DECLARE s public.shipments; j jsonb; i int; benar text;
BEGIN
  ASSERT public._samar_nama('Budi Santoso Putra') = 'Budi S. P.', 'nama disamarkan';
  SELECT * INTO s FROM public.shipments WHERE status = 'DELIVERED' AND receiver_phone IS NOT NULL LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'data uji: tidak ada resi diterima'; END IF;
  benar := right(regexp_replace(s.receiver_phone, '\D', '', 'g'), 4);
  ASSERT (public.public_track_extra(s.resi_no)->>'podPhoto') IS NULL, 'foto serah terima tidak lagi keluar tanpa verifikasi';
  ASSERT (public.public_bukti_terima(s.resi_no, benar)->>'ok')::boolean, 'angka benar diterima';
  ASSERT NOT (public.public_rate(s.resi_no, '0000', 5, NULL)->>'ok')::boolean OR benar = '0000', 'angka salah ditolak pada penilaian';
  FOR i IN 1..6 LOOP j := public.public_bukti_terima(s.resi_no, CASE WHEN benar = '1111' THEN '2222' ELSE '1111' END); END LOOP;
  ASSERT NOT (public.public_bukti_terima(s.resi_no, benar)->>'ok')::boolean, 'terkunci setelah 5 kali salah';
  DELETE FROM public.login_attempts WHERE key = md5('hp|' || s.id::text);
  RAISE NOTICE 'KEAMANAN LACAK LOLOS';
END $$;

-- 096: status absen pribadi memakai zona absen cabang (WIB/WITA/WIT), sama dengan hr_attend. Sebelumnya selalu WITA sehingga karyawan cabang WIB yang absen pukul 23:00-24:00 WIB tidak terlihat sudah masuk.
CREATE OR REPLACE FUNCTION public.hr_my_status() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE z text; d date;
BEGIN
  IF public.my_role() IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terdaftar sebagai petugas. Hubungi pemilik.' USING ERRCODE = '42501'; END IF;
  -- Hari kerja mengikuti zona absen cabang karyawan (sama dengan hr_attend), bukan selalu WITA.
  SELECT b.absen_zona INTO z FROM public.hr_employees h JOIN public.branches_partners b ON b.id = h.branch_id WHERE h.user_id = auth.uid();
  d := (now() AT TIME ZONE coalesce(z, 'Asia/Makassar'))::date;
  RETURN jsonb_build_object(
    'tanggal', d,
    'masuk', (SELECT check_in FROM public.hr_attendance WHERE user_id = auth.uid() AND work_date = d),
    'pulang', (SELECT check_out FROM public.hr_attendance WHERE user_id = auth.uid() AND work_date = d),
    'shiftHariIni', (SELECT shift FROM public.hr_shifts WHERE user_id = auth.uid() AND work_date = d),
    'shiftBesok', (SELECT shift FROM public.hr_shifts WHERE user_id = auth.uid() AND work_date = d + 1),
    'cuti', coalesce((SELECT jsonb_agg(jsonb_build_object('id', l.id, 'kind', l.kind, 'dari', l.from_date, 'sampai', l.to_date, 'alasan', l.reason, 'status', l.status, 'catatan', l.decision_note) ORDER BY l.from_date DESC)
      FROM (SELECT * FROM public.hr_leaves WHERE user_id = auth.uid() ORDER BY from_date DESC LIMIT 6) l), '[]'::jsonb),
    'dokumenHampirHabis', coalesce((SELECT jsonb_agg(jsonb_build_object('kind', x.kind, 'berlaku', x.expires_on) ORDER BY x.expires_on)
      FROM public.hr_documents x WHERE x.user_id = auth.uid() AND x.expires_on IS NOT NULL AND x.expires_on <= d + 30), '[]'::jsonb));
END $$;

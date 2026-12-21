-- 198 (arahan pemilik, 21 Des 2026): Driver tujuan (mis. Driver Makassar yang membawa barang dari pelabuhan ke gudang) dicatat per orang.
-- Setelah manifest tiba, Kepala Ops / PIC / Kepala Gudang cabang tujuan memilih Driver pengantar. Kepala Gudang tidak bisa menerima manifest sebelum itu tercatat.
ALTER TABLE public.manifests ADD COLUMN IF NOT EXISTS driver_tujuan_id uuid REFERENCES public.users(id),
  ADD COLUMN IF NOT EXISTS driver_tujuan_at timestamptz, ADD COLUMN IF NOT EXISTS driver_tujuan_oleh uuid REFERENCES public.users(id);

CREATE OR REPLACE FUNCTION public.manifest_driver_tujuan_opsi(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; m public.manifests; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','KEPALA_OPS','DEPO','HUB_MANAGER','WAREHOUSE']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Manifest tidak ditemukan.'; END IF;
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', u.id, 'nama', u.full_name) ORDER BY u.full_name)
    FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id
    WHERE ep.role = 'DRIVER' AND u.status = 'ACTIVE' AND ep.branch_id = m.dest_id), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.manifest_set_driver_tujuan(p_id uuid, p_driver uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; m public.manifests; b uuid := public.my_branch(); nama text;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','KEPALA_OPS','DEPO','HUB_MANAGER','WAREHOUSE']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Manifest tidak ditemukan.'; END IF;
  IF r <> 'SUPER_ADMIN' AND m.dest_id IS DISTINCT FROM b THEN RAISE EXCEPTION 'Manifest ini bukan untuk cabang Anda.'; END IF;
  IF m.status NOT IN ('IN_TRANSIT','ARRIVED','UNLOADED') THEN RAISE EXCEPTION 'Driver tujuan dicatat setelah kapal berangkat.'; END IF;
  IF m.gudang_terima_at IS NOT NULL THEN RAISE EXCEPTION 'Manifest sudah diterima gudang, Driver tujuan tidak bisa diubah.'; END IF;
  IF p_driver IS NULL THEN RAISE EXCEPTION 'Pilih Driver pengantar.'; END IF;
  SELECT u.full_name INTO nama FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id
    WHERE ep.role = 'DRIVER' AND u.status = 'ACTIVE' AND u.id = p_driver AND ep.branch_id = m.dest_id;
  IF nama IS NULL THEN RAISE EXCEPTION 'Driver tidak ditemukan di cabang tujuan.'; END IF;
  UPDATE public.manifests SET driver_tujuan_id = p_driver, driver_tujuan_at = now(), driver_tujuan_oleh = auth.uid(), updated_at = now() WHERE id = p_id;
  PERFORM public.log_audit('manifest_set_driver_tujuan', 'manifests', p_id, NULL, jsonb_build_object('driver', p_driver, 'nama', nama));
  RETURN jsonb_build_object('ok', true, 'nama', nama);
END $$;
REVOKE ALL ON FUNCTION public.manifest_driver_tujuan_opsi(uuid), public.manifest_set_driver_tujuan(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_driver_tujuan_opsi(uuid), public.manifest_set_driver_tujuan(uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS text LANGUAGE plpgsql AS $$
BEGIN
  IF position(a in n) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan: %', left(a, 80); END IF;
  RETURN replace(n, a, b);
END $$;

DO $$ DECLARE d text; n text; BEGIN
  -- Kepala Gudang tidak bisa menerima sebelum Driver tujuan tercatat.
  d := pg_get_functiondef('public.manifest_gudang_terima'::regproc);
  n := pg_temp._ganti(d, 'IF m.gudang_terima_at IS NOT NULL THEN RAISE EXCEPTION ''Sudah diterima gudang.''; END IF;',
    'IF m.gudang_terima_at IS NOT NULL THEN RAISE EXCEPTION ''Sudah diterima gudang.''; END IF; IF m.driver_tujuan_id IS NULL THEN RAISE EXCEPTION ''Catat dulu Driver yang mengantar barang dari pelabuhan ke gudang.''; END IF;');
  EXECUTE n;
  -- Detail manifest memuat nama Driver tujuan.
  d := pg_get_functiondef('public.manifest_get'::regproc);
  n := pg_temp._ganti(d, '''picNama'', (SELECT full_name FROM public.users WHERE id = m.pic_user_id),',
    '''driverTujuanNama'', (SELECT full_name FROM public.users WHERE id = m.driver_tujuan_id), ''driverTujuanAt'', m.driver_tujuan_at, ''picNama'', (SELECT full_name FROM public.users WHERE id = m.pic_user_id),');
  EXECUTE n;
END $$;

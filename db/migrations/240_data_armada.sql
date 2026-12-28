-- 240: Data armada sendiri (arahan pemilik, 28 Des 2026): plat, jenis, kapasitas, status, masa berlaku surat, jadwal servis.
CREATE TABLE IF NOT EXISTS public.armada (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id uuid NOT NULL REFERENCES public.branches_partners(id),
  plat text NOT NULL,
  jenis text NOT NULL,
  kapasitas_kg integer CHECK (kapasitas_kg IS NULL OR kapasitas_kg BETWEEN 1 AND 100000),
  kapasitas_cbm numeric(6,2) CHECK (kapasitas_cbm IS NULL OR (kapasitas_cbm > 0 AND kapasitas_cbm <= 200)),
  status text NOT NULL DEFAULT 'SIAP' CHECK (status IN ('SIAP','SERVIS','RUSAK','NONAKTIF')),
  stnk_sampai date,
  kir_sampai date,
  asuransi_sampai date,
  servis_berikutnya date,
  catatan text,
  diubah_by uuid REFERENCES public.users(id),
  diubah_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS armada_plat_unik ON public.armada((replace(plat, ' ', '')));
CREATE INDEX IF NOT EXISTS armada_cabang_idx ON public.armada(branch_id);
ALTER TABLE public.armada ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.armada FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.armada_daftar() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid := public.my_branch(); hari date := (now() AT TIME ZONE 'Asia/Makassar')::date;
BEGIN
  r := public.require_role(ARRAY['KEPALA_OPS','SUPER_ADMIN','OWNER']);
  RETURN jsonb_build_object(
    'hariIni', hari,
    'cabang', coalesce((SELECT jsonb_agg(jsonb_build_object('id', bp.id, 'nama', bp.name) ORDER BY bp.name) FROM public.branches_partners bp
        WHERE bp.status = 'ACTIVE' AND (CASE WHEN r = 'KEPALA_OPS' AND b IS NOT NULL THEN bp.id = b ELSE bp.type = 'HUB' END)), '[]'::jsonb),
    'items', coalesce((SELECT jsonb_agg(jsonb_build_object('id', a.id, 'cabangId', a.branch_id, 'cabang', bp.name, 'plat', a.plat, 'jenis', a.jenis,
        'kg', a.kapasitas_kg, 'cbm', a.kapasitas_cbm, 'status', a.status, 'stnk', a.stnk_sampai, 'kir', a.kir_sampai, 'asuransi', a.asuransi_sampai,
        'servis', a.servis_berikutnya, 'catatan', a.catatan) ORDER BY (a.status = 'NONAKTIF'), bp.name, a.plat)
      FROM public.armada a JOIN public.branches_partners bp ON bp.id = a.branch_id WHERE r <> 'KEPALA_OPS' OR b IS NULL OR a.branch_id = b), '[]'::jsonb));
END $$;

CREATE OR REPLACE FUNCTION public.armada_simpan(p_id uuid, p_cabang uuid, p_plat text, p_jenis text, p_kg integer, p_cbm numeric, p_status text,
  p_stnk date, p_kir date, p_asuransi date, p_servis date, p_catatan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch(); r text; v_plat text := upper(regexp_replace(btrim(coalesce(p_plat, '')), '\s+', ' ', 'g')); vid uuid := p_id; lama public.armada;
BEGIN
  r := public.require_role(ARRAY['KEPALA_OPS','SUPER_ADMIN']);
  IF r = 'KEPALA_OPS' AND b IS NOT NULL THEN p_cabang := b; END IF;
  IF p_cabang IS NULL OR NOT EXISTS (SELECT 1 FROM public.branches_partners WHERE id = p_cabang) THEN RAISE EXCEPTION 'Pilih cabang kendaraan.'; END IF;
  IF length(v_plat) < 3 OR length(v_plat) > 15 THEN RAISE EXCEPTION 'Isi plat nomor kendaraan.'; END IF;
  IF length(btrim(coalesce(p_jenis, ''))) < 3 THEN RAISE EXCEPTION 'Pilih jenis kendaraan.'; END IF;
  IF p_status IS NULL OR p_status NOT IN ('SIAP','SERVIS','RUSAK','NONAKTIF') THEN RAISE EXCEPTION 'Pilih status kendaraan.'; END IF;
  IF p_kg IS NOT NULL AND p_kg NOT BETWEEN 1 AND 100000 THEN RAISE EXCEPTION 'Kapasitas kg tidak wajar.'; END IF;
  IF p_cbm IS NOT NULL AND (p_cbm <= 0 OR p_cbm > 200) THEN RAISE EXCEPTION 'Kapasitas CBM tidak wajar.'; END IF;
  IF EXISTS (SELECT 1 FROM public.armada a WHERE replace(a.plat, ' ', '') = replace(v_plat, ' ', '') AND a.id IS DISTINCT FROM p_id) THEN
    RAISE EXCEPTION 'Plat % sudah terdaftar.', v_plat; END IF;
  IF p_id IS NULL THEN
    INSERT INTO public.armada(branch_id, plat, jenis, kapasitas_kg, kapasitas_cbm, status, stnk_sampai, kir_sampai, asuransi_sampai, servis_berikutnya, catatan, diubah_by)
    VALUES (p_cabang, v_plat, left(btrim(p_jenis), 40), p_kg, p_cbm, p_status, p_stnk, p_kir, p_asuransi, p_servis, nullif(left(btrim(coalesce(p_catatan, '')), 300), ''), auth.uid())
    RETURNING id INTO vid;
  ELSE
    SELECT * INTO lama FROM public.armada WHERE id = p_id FOR UPDATE;
    IF NOT FOUND OR (r = 'KEPALA_OPS' AND b IS NOT NULL AND lama.branch_id <> b) THEN RAISE EXCEPTION 'Kendaraan tidak ditemukan.'; END IF;
    UPDATE public.armada SET branch_id = p_cabang, plat = v_plat, jenis = left(btrim(p_jenis), 40), kapasitas_kg = p_kg, kapasitas_cbm = p_cbm, status = p_status,
      stnk_sampai = p_stnk, kir_sampai = p_kir, asuransi_sampai = p_asuransi, servis_berikutnya = p_servis,
      catatan = nullif(left(btrim(coalesce(p_catatan, '')), 300), ''), diubah_by = auth.uid(), diubah_at = now() WHERE id = p_id;
  END IF;
  PERFORM public.log_audit('armada_simpan', 'armada', vid, to_jsonb(lama), jsonb_build_object('plat', v_plat, 'status', p_status));
  RETURN jsonb_build_object('id', vid);
END $$;

-- Kendaraan yang sedang servis, rusak, atau nonaktif tidak boleh dipakai surat jalan.
CREATE OR REPLACE FUNCTION public._sj_cek_armada() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s text;
BEGIN
  SELECT status INTO s FROM public.armada WHERE replace(plat, ' ', '') = replace(NEW.plat, ' ', '');
  IF s IS NOT NULL AND s <> 'SIAP' THEN
    RAISE EXCEPTION 'Kendaraan % tidak bisa dipakai: statusnya %.', NEW.plat, CASE s WHEN 'SERVIS' THEN 'sedang servis' WHEN 'RUSAK' THEN 'rusak' ELSE 'nonaktif' END;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._sj_cek_armada() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS sj_cek_armada ON public.surat_jalan_driver;
CREATE TRIGGER sj_cek_armada BEFORE INSERT ON public.surat_jalan_driver FOR EACH ROW EXECUTE FUNCTION public._sj_cek_armada();

DO $mig$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['armada_daftar()','armada_simpan(uuid,uuid,text,text,integer,numeric,text,date,date,date,date,text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $mig$;

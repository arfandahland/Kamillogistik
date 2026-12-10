-- 125: Aturan komisi Marketing, diatur manual oleh Pemilik / Super Admin / Kepala Cabang Jakarta (Jakarta = pemimpin, setara Pemilik untuk hal ini).
-- Kepala Cabang Makassar dan Surabaya TIDAK bisa mengatur. Marketing hanya melihat komisinya sendiri (perkiraan: persen x omzet bulan ini).
CREATE TABLE IF NOT EXISTS public.marketing_komisi_aturan (
  marketing_user_id uuid PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  persen numeric(5,2) NOT NULL CHECK (persen >= 0 AND persen <= 100),
  dasar text NOT NULL DEFAULT 'OMZET' CHECK (dasar IN ('OMZET')),
  updated_by uuid, updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.marketing_komisi_aturan ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.marketing_komisi_aturan FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.komisi_boleh_atur() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.employee_profiles e LEFT JOIN public.branches_partners b ON b.id = e.branch_id
                 WHERE e.user_id = auth.uid() AND (e.role IN ('SUPER_ADMIN','OWNER') OR (e.role = 'KEPALA_CABANG' AND b.code = 'JKT')));
$$;

CREATE OR REPLACE FUNCTION public.komisi_aturan_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.komisi_boleh_atur() THEN RAISE EXCEPTION 'Tidak berhak mengatur komisi.' USING ERRCODE = '42501'; END IF;
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', u.id, 'nama', u.full_name, 'persen', coalesce(k.persen, 0), 'diatur', k.marketing_user_id IS NOT NULL) ORDER BY u.full_name)
    FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id LEFT JOIN public.marketing_komisi_aturan k ON k.marketing_user_id = u.id
    WHERE ep.role = 'MARKETING' AND u.status = 'ACTIVE'), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.komisi_aturan_set(p_user uuid, p_persen numeric) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.komisi_boleh_atur() THEN RAISE EXCEPTION 'Tidak berhak mengatur komisi.' USING ERRCODE = '42501'; END IF;
  IF p_persen IS NULL OR p_persen < 0 OR p_persen > 100 THEN RAISE EXCEPTION 'Persen komisi harus 0 sampai 100.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.employee_profiles WHERE user_id = p_user AND role = 'MARKETING') THEN RAISE EXCEPTION 'Marketing tidak ditemukan.'; END IF;
  INSERT INTO public.marketing_komisi_aturan(marketing_user_id, persen, updated_by, updated_at) VALUES (p_user, p_persen, auth.uid(), now())
  ON CONFLICT (marketing_user_id) DO UPDATE SET persen = excluded.persen, updated_by = excluded.updated_by, updated_at = now();
  RETURN jsonb_build_object('ok', true);
END $$;

CREATE OR REPLACE FUNCTION public.marketing_komisi_saya() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b0 date := date_trunc('month', (now() AT TIME ZONE 'Asia/Makassar')::date)::date; f timestamptz; t timestamptz; om numeric; pr numeric; ada boolean;
BEGIN
  PERFORM public.require_role(ARRAY['MARKETING']);
  f := b0::timestamp AT TIME ZONE 'Asia/Makassar'; t := (b0 + interval '1 month')::date::timestamp AT TIME ZONE 'Asia/Makassar';
  SELECT persen, true INTO pr, ada FROM public.marketing_komisi_aturan WHERE marketing_user_id = auth.uid();
  SELECT coalesce(sum(i.total), 0) INTO om FROM public.shipments s JOIN public.invoices i ON i.shipment_id = s.id AND i.status <> 'VOID'
   WHERE s.marketing_user_id = auth.uid() AND s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t;
  RETURN jsonb_build_object('diatur', coalesce(ada, false), 'persen', coalesce(pr, 0), 'omzet', om, 'komisi', round(om * coalesce(pr, 0) / 100));
END $$;

REVOKE ALL ON FUNCTION public.komisi_boleh_atur(), public.komisi_aturan_list(), public.komisi_aturan_set(uuid, numeric), public.marketing_komisi_saya() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.komisi_boleh_atur(), public.komisi_aturan_list(), public.komisi_aturan_set(uuid, numeric), public.marketing_komisi_saya() TO authenticated;

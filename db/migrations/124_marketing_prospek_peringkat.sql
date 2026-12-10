-- 124: Halaman Sales/Marketing: prospek dan tindak lanjut, serta peringkat omzet bulanan antar marketing.
CREATE TABLE IF NOT EXISTS public.marketing_prospek (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  marketing_user_id uuid NOT NULL REFERENCES public.users(id),
  nama text NOT NULL CHECK (length(btrim(nama)) BETWEEN 2 AND 120),
  hp text CHECK (hp IS NULL OR length(hp) <= 30),
  catatan text CHECK (catatan IS NULL OR length(catatan) <= 500),
  status text NOT NULL DEFAULT 'BARU' CHECK (status IN ('BARU','DIHUBUNGI','PENAWARAN','DEAL','BATAL')),
  tindak_lanjut date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS marketing_prospek_user_idx ON public.marketing_prospek (marketing_user_id, status, tindak_lanjut);
ALTER TABLE public.marketing_prospek ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.marketing_prospek FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.prospek_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['MARKETING']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'nama', p.nama, 'hp', p.hp, 'catatan', p.catatan, 'status', p.status,
      'tindakLanjut', p.tindak_lanjut, 'terlambat', (p.tindak_lanjut IS NOT NULL AND p.tindak_lanjut < (now() AT TIME ZONE 'Asia/Makassar')::date AND p.status IN ('BARU','DIHUBUNGI','PENAWARAN')))
      ORDER BY (p.status IN ('DEAL','BATAL')), p.tindak_lanjut NULLS LAST, p.created_at DESC)
    FROM (SELECT * FROM public.marketing_prospek WHERE marketing_user_id = auth.uid() ORDER BY created_at DESC LIMIT 200) p), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.prospek_simpan(p_id uuid, p_nama text, p_hp text, p_catatan text, p_status text, p_tindak date) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE nid uuid;
BEGIN
  PERFORM public.require_role(ARRAY['MARKETING']);
  IF length(btrim(coalesce(p_nama, ''))) < 2 THEN RAISE EXCEPTION 'Nama prospek wajib diisi.'; END IF;
  IF coalesce(p_status, 'BARU') NOT IN ('BARU','DIHUBUNGI','PENAWARAN','DEAL','BATAL') THEN RAISE EXCEPTION 'Status tidak dikenal.'; END IF;
  IF p_id IS NULL THEN
    INSERT INTO public.marketing_prospek(marketing_user_id, nama, hp, catatan, status, tindak_lanjut)
    VALUES (auth.uid(), btrim(p_nama), nullif(btrim(coalesce(p_hp, '')), ''), nullif(btrim(coalesce(p_catatan, '')), ''), coalesce(p_status, 'BARU'), p_tindak) RETURNING id INTO nid;
  ELSE
    UPDATE public.marketing_prospek SET nama = btrim(p_nama), hp = nullif(btrim(coalesce(p_hp, '')), ''), catatan = nullif(btrim(coalesce(p_catatan, '')), ''),
      status = coalesce(p_status, status), tindak_lanjut = p_tindak, updated_at = now()
    WHERE id = p_id AND marketing_user_id = auth.uid() RETURNING id INTO nid;
    IF nid IS NULL THEN RAISE EXCEPTION 'Prospek tidak ditemukan.'; END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'id', nid);
END $$;

CREATE OR REPLACE FUNCTION public.prospek_hapus(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['MARKETING']);
  DELETE FROM public.marketing_prospek WHERE id = p_id AND marketing_user_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Prospek tidak ditemukan.'; END IF;
  RETURN jsonb_build_object('ok', true);
END $$;

-- Peringkat omzet bulan ini antar marketing (nama dan omzet; tanpa data pelanggan)
CREATE OR REPLACE FUNCTION public.marketing_peringkat() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE hari date := (now() AT TIME ZONE 'Asia/Makassar')::date; b0 date := date_trunc('month', (now() AT TIME ZONE 'Asia/Makassar')::date)::date; f timestamptz; t timestamptz;
BEGIN
  PERFORM public.require_role(ARRAY['MARKETING','SUPER_ADMIN','OWNER','FINANCE','KEPALA_CABANG']);
  f := b0::timestamp AT TIME ZONE 'Asia/Makassar'; t := (b0 + interval '1 month')::date::timestamp AT TIME ZONE 'Asia/Makassar';
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', x.id, 'nama', x.nama, 'omzet', x.omzet, 'resi', x.resi, 'saya', x.id = auth.uid()) ORDER BY x.omzet DESC, x.nama)
    FROM (SELECT u.id, u.full_name AS nama,
            coalesce((SELECT sum(i.total) FROM public.shipments s JOIN public.invoices i ON i.shipment_id = s.id AND i.status <> 'VOID'
                      WHERE s.marketing_user_id = u.id AND s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t), 0) AS omzet,
            (SELECT count(*) FROM public.shipments s WHERE s.marketing_user_id = u.id AND s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t) AS resi
          FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id WHERE ep.role = 'MARKETING' AND u.status = 'ACTIVE') x), '[]'::jsonb);
END $$;

REVOKE ALL ON FUNCTION public.prospek_list() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.prospek_simpan(uuid, text, text, text, text, date) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.prospek_hapus(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.marketing_peringkat() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.prospek_list() TO authenticated;
GRANT EXECUTE ON FUNCTION public.prospek_simpan(uuid, text, text, text, text, date) TO authenticated;
GRANT EXECUTE ON FUNCTION public.prospek_hapus(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.marketing_peringkat() TO authenticated;

-- Penghitung pemakaian halaman: berapa kali tiap halaman dibuka per peran per hari.
-- Tanpa identitas orang dan tanpa isi alamat selain bentuknya (id diganti [id]); hanya untuk memutuskan fitur mana yang dipakai.
CREATE TABLE IF NOT EXISTS public.page_usage (
  day date NOT NULL,
  role text NOT NULL,
  path text NOT NULL CHECK (length(path) <= 120),
  n integer NOT NULL DEFAULT 0,
  PRIMARY KEY (day, role, path)
);
ALTER TABLE public.page_usage ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.page_usage FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.page_usage_hit(p_path text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text := public.my_role(); d date := (now() AT TIME ZONE 'Asia/Makassar')::date;
BEGIN
  IF r IS NULL OR p_path IS NULL OR p_path !~ '^/app(/[a-z0-9\-\[\]]+)*$' OR length(p_path) > 120 THEN RETURN; END IF;
  INSERT INTO public.page_usage(day, role, path, n) VALUES (d, r, p_path, 1)
  ON CONFLICT (day, role, path) DO UPDATE SET n = public.page_usage.n + 1;
END $$;

CREATE OR REPLACE FUNCTION public.page_usage_report(p_days integer DEFAULT 28) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER']);
  RETURN coalesce((SELECT jsonb_agg(x ORDER BY (x->>'total')::int DESC) FROM (
    SELECT jsonb_build_object('path', path, 'total', sum(n), 'hariAktif', max(hari), 'perPeran', jsonb_object_agg(role, n)) AS x
    FROM (SELECT path, role, sum(n)::int AS n, count(DISTINCT day) AS hari FROM public.page_usage
          WHERE day >= (now() AT TIME ZONE 'Asia/Makassar')::date - greatest(1, least(coalesce(p_days, 28), 365)) GROUP BY path, role) t
    GROUP BY path) q), '[]'::jsonb);
END $$;

REVOKE ALL ON FUNCTION public.page_usage_hit(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.page_usage_report(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.page_usage_hit(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.page_usage_report(integer) TO authenticated;

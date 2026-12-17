-- 169: Sumber pelanggan pada resi. Kasir memilih: OWNER (pelanggan dari Owner), MARKETING (pilih nama), atau LANGSUNG (datang langsung).
-- Penjualan sumber OWNER tidak masuk peringkat/target/komisi marketing, dan tampil sebagai kartu di dashboard Pemilik.
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS sumber_pelanggan text CHECK (sumber_pelanggan IS NULL OR sumber_pelanggan IN ('OWNER','MARKETING','LANGSUNG'));
CREATE INDEX IF NOT EXISTS shipments_sumber_owner_idx ON public.shipments (created_at DESC) WHERE sumber_pelanggan = 'OWNER';
-- Resi lama yang sudah punya marketing ditandai MARKETING
UPDATE public.shipments SET sumber_pelanggan = 'MARKETING' WHERE marketing_user_id IS NOT NULL AND sumber_pelanggan IS NULL;

CREATE OR REPLACE FUNCTION public.resi_set_sumber(p_id uuid, p_sumber text, p_marketing uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; mk uuid;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','MITRA_POS']);
  IF p_sumber IS NULL OR p_sumber NOT IN ('OWNER','MARKETING','LANGSUNG') THEN RAISE EXCEPTION 'Pilih sumber pelanggan: Owner, Marketing, atau Datang langsung.'; END IF;
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
  IF public.my_role() = 'MITRA_POS' AND s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Resi ini bukan dari cabang Anda.'; END IF;
  IF p_sumber = 'MARKETING' THEN
    IF p_marketing IS NULL OR NOT EXISTS (SELECT 1 FROM public.employee_profiles WHERE user_id = p_marketing AND role = 'MARKETING') THEN RAISE EXCEPTION 'Pilih nama marketing.'; END IF;
    mk := p_marketing;
  END IF;
  IF s.sumber_pelanggan IS NOT DISTINCT FROM p_sumber AND s.marketing_user_id IS NOT DISTINCT FROM mk THEN RETURN jsonb_build_object('ok', true); END IF;
  UPDATE public.shipments SET sumber_pelanggan = p_sumber, marketing_user_id = mk, updated_at = now() WHERE id = p_id;
  PERFORM public.log_audit('resi_set_sumber', 'shipments', p_id, jsonb_build_object('sumber', s.sumber_pelanggan, 'marketing', s.marketing_user_id), jsonb_build_object('sumber', p_sumber, 'marketing', mk));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Kartu Pemilik: penjualan dari Owner (omzet dari faktur yang tidak batal; resi batal tidak dihitung)
CREATE OR REPLACE FUNCTION public.owner_penjualan_owner(p_from date DEFAULT NULL, p_to date DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  hari date := (now() AT TIME ZONE 'Asia/Makassar')::date;
  d1 date := coalesce(p_from, date_trunc('month', hari)::date); d2 date := coalesce(p_to, hari);
  f timestamptz; t timestamptz; fl timestamptz; tl timestamptz; sp int;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER']);
  IF d2 < d1 THEN RAISE EXCEPTION 'Tanggal akhir lebih awal dari tanggal awal.'; END IF;
  f := d1::timestamp AT TIME ZONE 'Asia/Makassar'; t := (d2 + 1)::timestamp AT TIME ZONE 'Asia/Makassar';
  sp := d2 - d1 + 1; tl := f; fl := ((d1 - sp)::timestamp AT TIME ZONE 'Asia/Makassar');
  RETURN jsonb_build_object('dari', d1, 'sampai', d2,
    'resi', (SELECT count(*) FROM public.shipments s WHERE s.sumber_pelanggan = 'OWNER' AND s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t),
    'omzet', coalesce((SELECT sum(i.total) FROM public.shipments s JOIN public.invoices i ON i.shipment_id = s.id AND i.status <> 'VOID'
                       WHERE s.sumber_pelanggan = 'OWNER' AND s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t), 0),
    'omzetSebelumnya', coalesce((SELECT sum(i.total) FROM public.shipments s JOIN public.invoices i ON i.shipment_id = s.id AND i.status <> 'VOID'
                       WHERE s.sumber_pelanggan = 'OWNER' AND s.status <> 'CANCELLED' AND s.created_at >= fl AND s.created_at < tl), 0),
    'omzetSemua', coalesce((SELECT sum(i.total) FROM public.shipments s JOIN public.invoices i ON i.shipment_id = s.id AND i.status <> 'VOID'
                       WHERE s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t), 0),
    'harian', coalesce((SELECT jsonb_agg(jsonb_build_object('d', x.d, 'n', x.n, 'omzet', x.omzet) ORDER BY x.d) FROM (
        SELECT (s.created_at AT TIME ZONE 'Asia/Makassar')::date AS d, count(DISTINCT s.id) AS n, coalesce(sum(i.total), 0) AS omzet
        FROM public.shipments s LEFT JOIN public.invoices i ON i.shipment_id = s.id AND i.status <> 'VOID'
        WHERE s.sumber_pelanggan = 'OWNER' AND s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t GROUP BY 1) x), '[]'::jsonb),
    'items', coalesce((SELECT jsonb_agg(jsonb_build_object('id', q.id, 'resiNo', q.resi_no, 'at', q.created_at, 'pelanggan', q.sender_name, 'tujuan', q.city,
        'status', q.status, 'total', q.total, 'invoiceStatus', q.istatus) ORDER BY q.created_at DESC) FROM (
        SELECT s.id, s.resi_no, s.created_at, s.sender_name, d.city, s.status, i.total, i.status AS istatus
        FROM public.shipments s JOIN public.branches_partners d ON d.id = s.dest_id
        LEFT JOIN LATERAL (SELECT i2.total, i2.status FROM public.invoices i2 WHERE i2.shipment_id = s.id AND i2.status <> 'VOID' ORDER BY i2.created_at DESC LIMIT 1) i ON true
        WHERE s.sumber_pelanggan = 'OWNER' AND s.status <> 'CANCELLED' AND s.created_at >= f AND s.created_at < t
        ORDER BY s.created_at DESC LIMIT 100) q), '[]'::jsonb));
END $$;

-- Resi sumber Owner dikeluarkan dari hitungan "tanpa marketing" pada laporan dan daftar marketing
DO $$
DECLARE d text; n text; nm text;
BEGIN
  FOREACH nm IN ARRAY ARRAY['marketing_report(date,date)','marketing_resi_list(uuid,date,date,integer)'] LOOP
    d := pg_get_functiondef(('public.' || nm)::regprocedure);
    n := replace(replace(d, 's.marketing_user_id IS NULL AND', 's.marketing_user_id IS NULL AND s.sumber_pelanggan IS DISTINCT FROM ''OWNER'' AND'),
                 's.marketing_user_id IS NULL))', 's.marketing_user_id IS NULL AND s.sumber_pelanggan IS DISTINCT FROM ''OWNER''))');
    IF n = d THEN RAISE EXCEPTION 'pola tidak ditemukan di %', nm; END IF;
    EXECUTE n;
  END LOOP;
END $$;

REVOKE ALL ON FUNCTION public.resi_set_sumber(uuid,text,uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.owner_penjualan_owner(date,date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resi_set_sumber(uuid,text,uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.owner_penjualan_owner(date,date) TO authenticated;

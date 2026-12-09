-- 121: Peringatan tempo habis untuk Finance Pusat (dan Pemilik/Super Admin).
--  Dihitung langsung dari invoice yang belum lunas, tanpa tabel baru: (a) lewat jatuh tempo, (b) jatuh tempo dalam 3 hari.
--  Memperluas prioritas_saya; peringatan lama (bypass PIC, barang tertinggal) tidak berubah.
CREATE OR REPLACE FUNCTION public.prioritas_saya() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch(); r text; lewat int; lewat_rp bigint; dekat int; dekat_rp bigint; items jsonb;
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','HUB_MANAGER','DEPO','SUPER_ADMIN','FINANCE','OWNER']);
  items := coalesce((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'jenis', p.jenis, 'pesan', p.pesan, 'at', p.created_at, 'shipmentId', p.shipment_id) ORDER BY p.created_at DESC)
    FROM public.peringatan_prioritas p WHERE p.branch_id = b AND p.selesai_at IS NULL
      AND ((p.jenis = 'BYPASS_PIC' AND r IN ('MITRA_POS','SUPER_ADMIN')) OR (p.jenis = 'TERTINGGAL' AND r IN ('MITRA_POS','HUB_MANAGER','SUPER_ADMIN')))), '[]'::jsonb);
  IF r IN ('FINANCE','OWNER','SUPER_ADMIN') THEN
    SELECT count(*) FILTER (WHERE x.due_date < current_date), coalesce(sum(x.sisa) FILTER (WHERE x.due_date < current_date), 0),
           count(*) FILTER (WHERE x.due_date >= current_date), coalesce(sum(x.sisa) FILTER (WHERE x.due_date >= current_date), 0)
      INTO lewat, lewat_rp, dekat, dekat_rp
    FROM (SELECT i.due_date, i.total - public.invoice_paid(i.id) AS sisa FROM public.invoices i
          WHERE i.status IN ('UNPAID','PARTIAL') AND i.due_date <= current_date + 3) x;
    IF lewat > 0 THEN
      items := jsonb_build_array(jsonb_build_object('id', 'tempo-lewat', 'jenis', 'TEMPO_HABIS', 'pesan', lewat || ' tagihan lewat jatuh tempo, sisa Rp' || to_char(lewat_rp, 'FM999G999G999G999'), 'at', now(), 'shipmentId', NULL)) || items;
    END IF;
    IF dekat > 0 THEN
      items := items || jsonb_build_array(jsonb_build_object('id', 'tempo-dekat', 'jenis', 'TEMPO_DEKAT', 'pesan', dekat || ' tagihan jatuh tempo dalam 3 hari, sisa Rp' || to_char(dekat_rp, 'FM999G999G999G999'), 'at', now(), 'shipmentId', NULL));
    END IF;
  END IF;
  RETURN jsonb_build_object('items', items);
END $$;
REVOKE ALL ON FUNCTION public.prioritas_saya() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.prioritas_saya() TO authenticated;

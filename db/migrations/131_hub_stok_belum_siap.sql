-- Daftar ringkas "Stok belum siap" untuk Kepala gudang: resi di gudang asal yang belum selesai ditimbang.
-- Dipakai satu alur terpadu Pindai, Timbang, QC dan Penempatan. Hanya baca.
CREATE OR REPLACE FUNCTION public.hub_stok_belum_siap() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','SUPER_ADMIN','OWNER']);
  b := public.my_branch();
  IF b IS NULL THEN RETURN '[]'::jsonb; END IF;
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(z) ORDER BY z."dibuat" DESC) FROM (
    SELECT s.id, s.resi_no AS "resiNo", s.receiver_name AS receiver, d.city AS tujuan, s.created_at AS "dibuat",
      (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id)::int AS koli,
      (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id AND i.weight_kg IS NOT NULL)::int AS ditimbang,
      (SELECT coalesce(sum(i.weight_kg), 0) FROM public.shipment_items i WHERE i.shipment_id = s.id) AS kg,
      (SELECT coalesce(sum(i.l_cm * i.w_cm * i.h_cm), 0) / 1000000.0 FROM public.shipment_items i WHERE i.shipment_id = s.id AND i.l_cm IS NOT NULL AND i.w_cm IS NOT NULL AND i.h_cm IS NOT NULL) AS cbm,
      (SELECT string_agg(i.l_cm || '×' || i.w_cm || '×' || i.h_cm, ', ' ORDER BY i.barcode) FROM public.shipment_items i WHERE i.shipment_id = s.id AND i.l_cm IS NOT NULL AND i.w_cm IS NOT NULL AND i.h_cm IS NOT NULL) AS dimensi
    FROM public.shipments s JOIN public.branches_partners d ON d.id = s.dest_id
    WHERE s.origin_id = b AND s.status = 'AT_ORIGIN_HUB'
    ORDER BY s.created_at DESC LIMIT 300) z), '[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.hub_stok_belum_siap() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.hub_stok_belum_siap() TO authenticated;

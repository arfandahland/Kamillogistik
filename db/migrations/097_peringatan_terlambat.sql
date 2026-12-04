-- 097: peringatan keterlambatan. Resi yang masih di perjalanan (manifest sudah berangkat) padahal ETA manifest sudah lewat.
-- Tidak mengubah data; hanya daftar baca. Pemilik dan Super Admin melihat semua, cabang melihat resi asal atau tujuannya.
CREATE OR REPLACE FUNCTION public.shipment_late_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','HUB_MANAGER','WAREHOUSE','CS_SALES','MITRA_POS']);
  RETURN coalesce((SELECT jsonb_agg(x ORDER BY (x->>'telatHari')::int DESC, x->>'resiNo') FROM (
    SELECT jsonb_build_object('id', s.id, 'resiNo', s.resi_no, 'status', s.status, 'pengirim', s.sender_name, 'penerima', s.receiver_name,
        'asal', oc.city, 'tujuan', dc.city, 'manifest', m.code, 'moda', m.mode, 'eta', m.eta,
        'telatHari', greatest(1, ceil(extract(epoch FROM (now() - m.eta)) / 86400.0))::int) AS x
    FROM public.shipments s
    JOIN public.manifests m ON m.id = s.manifest_id
    JOIN public.branches_partners oc ON oc.id = s.origin_id JOIN public.branches_partners dc ON dc.id = s.dest_id
    WHERE s.status IN ('LOADED','IN_TRANSIT_SEA','ARRIVED_DEST_PORT') AND m.eta IS NOT NULL AND m.eta < now()
      AND (r IN ('SUPER_ADMIN','OWNER') OR s.origin_id = b OR s.dest_id = b)
    LIMIT 500) q), '[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.shipment_late_list() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.shipment_late_list() TO authenticated;

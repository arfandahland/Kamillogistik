-- 182: Stok masuk membedakan barang yang berakhir di kota ini (siap diambil) dan barang transit (tunggu distribusi Manajer Operasional).
-- Barang yang menuju gudang cabang saya sebagai tujuan, dari kota asal mana pun, yang belum diserahkan ke penerima.
-- fase: belum_berangkat | dalam_perjalanan | sudah_tiba
CREATE OR REPLACE FUNCTION public.gudang_masuk() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch();
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER']);
  IF b IS NULL THEN RETURN jsonb_build_object('rows', '[]'::jsonb); END IF;
  RETURN jsonb_build_object('rows', coalesce((SELECT jsonb_agg(to_jsonb(z) ORDER BY z."urut" DESC) FROM (
    SELECT s.id, s.resi_no AS "resiNo", s.receiver_name AS receiver, o.city AS asal, s.status,
      m.code AS manifest, m.eta,
      (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id)::int AS koli,
      (SELECT coalesce(sum(i.weight_kg), 0) FROM public.shipment_items i WHERE i.shipment_id = s.id) AS kg,
      CASE
        WHEN s.status IN ('ARRIVED_DEST_PORT','AT_DEST_HUB') OR m.status IN ('ARRIVED','UNLOADED') THEN 'sudah_tiba'
        WHEN s.status LIKE 'IN_TRANSIT%' OR m.status = 'IN_TRANSIT' THEN 'dalam_perjalanan'
        ELSE 'belum_berangkat' END AS fase,
      CASE WHEN lower(coalesce(s.dest_regency, '')) LIKE '%' || lower(coalesce(db.city, '~')) || '%' THEN 'LOKAL' ELSE 'TRANSIT' END AS arah,
      s.updated_at AS "urut"
    FROM public.shipments s JOIN public.branches_partners o ON o.id = s.origin_id JOIN public.branches_partners db ON db.id = s.dest_id LEFT JOIN public.manifests m ON m.id = s.manifest_id
    WHERE s.dest_id = b AND s.origin_id <> b AND s.closed_at IS NULL
      AND s.status NOT IN ('CANCELLED','EXCEPTION','DELIVERED','OUT_FOR_DELIVERY')
    ORDER BY s.updated_at DESC LIMIT 400) z), '[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.gudang_masuk() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.gudang_masuk() TO authenticated;

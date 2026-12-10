-- 126: Manifest otomatis (arahan pemilik, 10 Des 2026).
-- Setelah Kepala gudang menimbang, resi otomatis berstatus "siap kirim" (SORTED_INVOICED).
-- Kasir tidak lagi memilih resi satu per satu: sistem mengelompokkan per tujuan dan jalur,
-- lalu satu ketukan membuat manifest dan memasukkan semua resi yang siap.
-- Penyegelan tetap manual (konfirmasi fisik muatan).

CREATE OR REPLACE FUNCTION public.manifest_siap_muat() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch();
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  RETURN coalesce((
    SELECT jsonb_agg(g ORDER BY g->>'kota', g->>'mode') FROM (
      SELECT jsonb_build_object('dest', d.code, 'kota', d.city, 'mode', s.mode, 'resi', count(*),
        'kg', coalesce(sum((SELECT sum(i.weight_kg) FROM public.shipment_items i WHERE i.shipment_id = s.id)), 0)) AS g
      FROM public.shipments s JOIN public.branches_partners d ON d.id = s.dest_id
      WHERE s.status = 'SORTED_INVOICED' AND s.manifest_id IS NULL AND coalesce(s.leg_from_id, s.origin_id) = b
        AND NOT EXISTS (SELECT 1 FROM public.shipment_issues x WHERE x.shipment_id = s.id AND x.status = 'OPEN')
      GROUP BY d.code, d.city, s.mode
    ) q), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.manifest_otomatis(p_dest text, p_mode text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch(); did uuid; mid uuid; kode text; r record; ok int := 0; lewat int := 0; res jsonb;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  SELECT id INTO did FROM public.branches_partners WHERE code = upper(trim(coalesce(p_dest, ''))) AND status = 'ACTIVE';
  IF did IS NULL THEN RAISE EXCEPTION 'Kota tujuan tidak ditemukan.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.shipments s WHERE s.status = 'SORTED_INVOICED' AND s.manifest_id IS NULL
      AND s.dest_id = did AND s.mode = p_mode AND coalesce(s.leg_from_id, s.origin_id) = b
      AND NOT EXISTS (SELECT 1 FROM public.shipment_issues x WHERE x.shipment_id = s.id AND x.status = 'OPEN')) THEN
    RAISE EXCEPTION 'Belum ada resi siap muat untuk tujuan dan jalur ini.'; END IF;
  SELECT id, code INTO mid, kode FROM public.manifests
    WHERE origin_id = b AND dest_id = did AND mode = p_mode AND status = 'OPEN' ORDER BY created_at DESC LIMIT 1;
  IF mid IS NULL THEN
    res := public.manifest_create(p_dest, p_mode);
    mid := (res->>'id')::uuid; kode := res->>'code';
  END IF;
  FOR r IN SELECT s.resi_no FROM public.shipments s
    WHERE s.status = 'SORTED_INVOICED' AND s.manifest_id IS NULL AND s.dest_id = did AND s.mode = p_mode
      AND coalesce(s.leg_from_id, s.origin_id) = b
      AND NOT EXISTS (SELECT 1 FROM public.shipment_issues x WHERE x.shipment_id = s.id AND x.status = 'OPEN')
    ORDER BY s.created_at LOOP
    BEGIN
      PERFORM public.manifest_add(mid, r.resi_no);
      ok := ok + 1;
    EXCEPTION WHEN OTHERS THEN
      lewat := lewat + 1;
    END;
  END LOOP;
  RETURN jsonb_build_object('id', mid, 'code', kode, 'ditambah', ok, 'dilewati', lewat);
END $$;

REVOKE ALL ON FUNCTION public.manifest_siap_muat() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.manifest_otomatis(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_siap_muat() TO authenticated;
GRANT EXECUTE ON FUNCTION public.manifest_otomatis(text, text) TO authenticated;

-- Menu Kapal: tiap jadwal kapal beserta manifest yang terikat padanya (hanya baca).
-- Juga daftar manifest jalur laut yang belum terikat ke kapal mana pun.
CREATE OR REPLACE FUNCTION public.kapal_ringkas(p_scope text DEFAULT 'AKTIF') RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid := public.my_branch(); sempit boolean; semua boolean := coalesce(p_scope, 'AKTIF') = 'SEMUA';
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','MITRA_POS','HUB_MANAGER','WAREHOUSE','DEPO','KEPALA_OPS','KEPALA_CABANG','FINANCE','FINANCE_CABANG','MV','MV_MASTER']);
  -- Peran cabang hanya melihat jadwal/manifest yang menyentuh cabangnya (asal atau tujuan); Kasir hanya asal.
  sempit := r IN ('MITRA_POS','HUB_MANAGER','WAREHOUSE','DEPO','KEPALA_OPS','KEPALA_CABANG','FINANCE_CABANG') AND b IS NOT NULL;
  RETURN jsonb_build_object(
    'kapal', coalesce((SELECT jsonb_agg(x ORDER BY etd) FROM (
      SELECT s.etd, jsonb_build_object('id', s.id, 'kapal', s.vessel_name, 'voyage', s.voyage_no,
        'asal', o.name, 'asalKode', o.code, 'tujuan', d.name, 'tujuanKode', d.code,
        'etd', s.etd, 'eta', s.eta, 'tutup', s.closing_at, 'status', s.status, 'catatan', s.note,
        'manifest', coalesce((SELECT jsonb_agg(jsonb_build_object(
            'id', m.id, 'kode', coalesce(m.code, left(m.id::text, 8)), 'status', m.status, 'sjTujuan', m.sj_tujuan,
            'kontainer', m.container_no, 'tujuan', md.name,
            'resi', (SELECT count(*) FROM public.shipments sh WHERE sh.manifest_id = m.id),
            'kg', (SELECT coalesce(sum(sh.berat_tagih_kg), 0) FROM public.shipments sh WHERE sh.manifest_id = m.id),
            'picNama', (SELECT u.full_name FROM public.users u WHERE u.id = m.pic_user_id)) ORDER BY m.created_at)
          FROM public.manifests m LEFT JOIN public.branches_partners md ON md.id = m.dest_id WHERE m.schedule_id = s.id), '[]'::jsonb)) AS x
      FROM public.sailing_schedules s
      JOIN public.branches_partners o ON o.id = s.origin_id JOIN public.branches_partners d ON d.id = s.dest_id
      WHERE (CASE WHEN semua THEN s.etd >= now() - interval '120 days'
                  ELSE s.status IN ('OPEN','CLOSED','DEPARTED') AND coalesce(s.eta, s.etd) >= now() - interval '7 days' END)
        AND (NOT sempit OR (r = 'MITRA_POS' AND s.origin_id = b) OR (r <> 'MITRA_POS' AND (s.origin_id = b OR s.dest_id = b)))
      ORDER BY s.etd LIMIT 100) t), '[]'::jsonb),
    'tanpaKapal', coalesce((SELECT jsonb_agg(jsonb_build_object(
        'id', m.id, 'kode', coalesce(m.code, left(m.id::text, 8)), 'status', m.status, 'sjTujuan', m.sj_tujuan,
        'kontainer', m.container_no, 'tujuan', md.name, 'asal', mo.name,
        'resi', (SELECT count(*) FROM public.shipments sh WHERE sh.manifest_id = m.id)) ORDER BY m.created_at DESC)
      FROM (SELECT * FROM public.manifests WHERE type = 'MASTER' AND mode = 'LAUT' AND schedule_id IS NULL AND status <> 'UNLOADED'
              AND (NOT sempit OR (r = 'MITRA_POS' AND origin_id = b) OR (r <> 'MITRA_POS' AND (origin_id = b OR dest_id = b)))
            ORDER BY created_at DESC LIMIT 50) m
      LEFT JOIN public.branches_partners md ON md.id = m.dest_id LEFT JOIN public.branches_partners mo ON mo.id = m.origin_id), '[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.kapal_ringkas(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.kapal_ringkas(text) TO authenticated;

-- 263: Pengingat manifest yang sudah disegel tetapi belum berangkat. Hanya baca.
-- Dilihat dari sisi kota asal; Super Admin dan Pemilik melihat semua; PIC hanya manifest yang diserahkan kepadanya.
CREATE OR REPLACE FUNCTION public.manifest_belum_berangkat() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; br uuid := public.my_branch(); me uuid := auth.uid();
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','KEPALA_OPS','MV','DEPO','HUB_MANAGER','MITRA_POS']);
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.disegel) FROM (
    SELECT m.id, m.code, o.city AS asal, d.city AS tujuan, m.sealed_at AS disegel,
           floor(extract(epoch FROM (now() - m.sealed_at)) / 3600)::int AS jam,
           (m.sealed_at < now() - interval '24 hours' OR coalesce(m.departure_at < now(), false)) AS telat,
           (SELECT count(*) FROM public._resi_di(m.id)) AS resi,
           CASE WHEN m.pending_to_user IS NOT NULL THEN 'Menunggu ' || coalesce((SELECT u.full_name FROM public.users u WHERE u.id = m.pending_to_user), 'penerima') || ' menekan terima'
                WHEN m.pic_user_id IS NOT NULL THEN 'Menunggu PIC ' || coalesce((SELECT u.full_name FROM public.users u WHERE u.id = m.pic_user_id), '') || ' menekan Berlayar'
                ELSE 'Menunggu Kepala Operasional memberangkatkan' END AS menunggu
      FROM public.manifests m
      JOIN public.branches_partners o ON o.id = m.origin_id
      JOIN public.branches_partners d ON d.id = m.dest_id
     WHERE m.status = 'SEALED' AND m.sealed_at IS NOT NULL AND public.manifest_visible(m.id)
       AND (r IN ('SUPER_ADMIN','OWNER') OR (r = 'DEPO' AND m.pic_user_id = me) OR (r <> 'DEPO' AND m.origin_id = br))
     ORDER BY m.sealed_at LIMIT 50) q), '[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.manifest_belum_berangkat() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_belum_berangkat() TO authenticated;

-- 230 (tahap 3 PIC Depo): alasan alih ke curah wajib, daftar alihan, catatan "Diterima PIC Depo", dan data Lembar Verifikasi Muatan.
CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;

SELECT pg_temp._ganti('pic_pindah_curah', $a$IF c = '' THEN$a$, $b$IF length(coalesce(a, '')) < 10 THEN RAISE EXCEPTION 'Alasan pemindahan wajib diisi, minimal 10 huruf.'; END IF;
  IF c = '' THEN$b$);

SELECT pg_temp._ganti('pic_terima_manifest', $a$PERFORM public.log_audit('pic_terima_manifest'$a$, $b$PERFORM public.manifest_log(x.id, x.status, NULL, 'Diterima PIC Depo' || CASE m.sj_tujuan WHEN 'CURAH' THEN ' Kapal Curah' WHEN 'KONTAINER' THEN ' Kontainer' ELSE '' END || ' (manifest ' || m.code || ')')
      FROM public.shipments x WHERE x.manifest_id = p_id;
    PERFORM public.log_audit('pic_terima_manifest'$b$);

-- Resi yang dipindah dari kontainer dan belum diterima PIC di manifest barunya ("dalam pemindahan").
CREATE FUNCTION public.depo_alihan() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid;
BEGIN
  PERFORM public.require_role(ARRAY['DEPO','SUPER_ADMIN','OWNER']);
  b := public.my_branch();
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."resiNo") FROM (
    SELECT s.id, s.resi_no AS "resiNo", s.receiver_name AS penerima, d.city AS tujuan, s.extra->>'dipindahDariKontainer' AS "dariManifest",
           n.code AS "manifestBaru", (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id) AS koli
    FROM public.shipments s
    JOIN public.branches_partners d ON d.id = s.dest_id
    LEFT JOIN public.manifests n ON n.id = s.manifest_id
    WHERE s.extra->>'dipindahDariKontainer' IS NOT NULL AND s.status NOT IN ('DELIVERED','CANCELLED')
      AND (b IS NULL OR coalesce(s.leg_from_id, s.origin_id) = b  -- cabang tempat barang berada
           OR EXISTS (SELECT 1 FROM public.manifests o WHERE o.code = s.extra->>'dipindahDariKontainer' AND o.pic_user_id = auth.uid()))
      AND (s.manifest_id IS NULL OR (n.status IN ('OPEN','SEALED') AND n.pic_diterima_at IS NULL))
    LIMIT 100) x), '[]'::jsonb);
END $$;

-- Isi Lembar Verifikasi Muatan. Hak lihat mengikuti manifest_get.
CREATE FUNCTION public.manifest_verifikasi(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests;
BEGIN
  PERFORM public.manifest_get(p_id);
  SELECT * INTO m FROM public.manifests WHERE id = p_id;
  RETURN jsonb_build_object('code', m.code, 'mode', m.mode, 'sjTujuan', m.sj_tujuan, 'kontainer', m.container_no, 'segel', m.seal_no,
    'kapal', m.carrier_name, 'voyage', m.voyage_no, 'kunciAt', m.moda_detail->>'kunciAt', 'kunciOleh', m.moda_detail->>'kunciOleh',
    'asal', (SELECT name FROM public.branches_partners WHERE id = m.origin_id), 'tujuan', (SELECT name FROM public.branches_partners WHERE id = m.dest_id),
    'pic', (SELECT full_name FROM public.users WHERE id = m.pic_user_id),
    'resi', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."resiNo") FROM (
      SELECT s.resi_no AS "resiNo", s.receiver_name AS penerima, s.contents AS isi, count(*) AS koli, count(mi.sort_scanned_at) AS dihitung,
             coalesce(sum(i.weight_kg), 0) AS kg
      FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id JOIN public.shipments s ON s.id = i.shipment_id
      WHERE mi.manifest_id = p_id GROUP BY s.id) x), '[]'::jsonb));
END $$;

REVOKE ALL ON FUNCTION public.depo_alihan(), public.manifest_verifikasi(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.depo_alihan(), public.manifest_verifikasi(uuid) TO authenticated;

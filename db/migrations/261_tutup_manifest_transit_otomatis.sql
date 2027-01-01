-- 261: (a) Manifest ke kota tanpa petugas gudang (mis. Manado) ditutup Divisi MV, atau otomatis bila
-- semua resinya sudah diterima. (b) Manifest otomatis bisa "lewat hub": barang untuk kota yang singgah
-- di hub (mis. Manado lewat Makassar) digabung ke satu manifest hub. Resi FCL tidak ikut.

-- Kota tanpa akun petugas yang bisa membongkar. Kota "tanpa gerai" punya alur sendiri (MV Pelabuhan, 259).
CREATE OR REPLACE FUNCTION public._tanpa_petugas_gudang(p_branch uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.branches_partners b WHERE b.id = p_branch AND NOT b.tanpa_gerai)
     AND NOT EXISTS (SELECT 1 FROM public.employee_profiles e JOIN public.users u ON u.id = e.user_id
       WHERE e.branch_id = p_branch AND u.status = 'ACTIVE' AND e.role IN ('HUB_MANAGER','WAREHOUSE','DEPO','MITRA_POS'))
$$;
REVOKE ALL ON FUNCTION public._tanpa_petugas_gudang(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.mv_manifest_bisa_tutup(p_id uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','MV']);
  RETURN public.manifest_visible(p_id) AND EXISTS (SELECT 1 FROM public.manifests m
    WHERE m.id = p_id AND m.status IN ('IN_TRANSIT','ARRIVED') AND public._tanpa_petugas_gudang(m.dest_id));
END $$;

CREATE OR REPLACE FUNCTION public.mv_manifest_tutup(p_id uuid, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; s record; dname text; n int := 0; nt text := nullif(left(btrim(coalesce(p_note, '')), 300), '');
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','MV']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR NOT public.manifest_visible(p_id) THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan tugas Anda.'; END IF;
  IF m.status NOT IN ('IN_TRANSIT','ARRIVED') THEN RAISE EXCEPTION 'Manifest ini belum berangkat atau sudah selesai.'; END IF;
  IF NOT public._tanpa_petugas_gudang(m.dest_id) THEN RAISE EXCEPTION 'Kota tujuan punya petugas gudang. Petugas di sana yang menandai tiba dan membongkar.'; END IF;
  SELECT name INTO dname FROM public.branches_partners WHERE id = m.dest_id;
  FOR s IN SELECT id FROM public.shipments WHERE id IN (SELECT _rd.idr FROM public._resi_di(p_id) _rd(idr)) AND status = 'IN_TRANSIT_SEA' FOR UPDATE LOOP
    UPDATE public.shipments SET status = 'ARRIVED_DEST_PORT' WHERE id = s.id;
    PERFORM public.manifest_log(s.id, 'ARRIVED_DEST_PORT', dname, 'Tiba di kota tujuan · manifest ' || m.code);
    n := n + 1;
  END LOOP;
  UPDATE public.manifests SET status = 'UNLOADED', arrived_at = coalesce(arrived_at, now()), unloaded_at = now(),
    unload_note = coalesce(nt, 'Ditutup Divisi MV: tidak ada petugas gudang di kota tujuan') WHERE id = p_id;
  PERFORM public.log_audit('mv_manifest_tutup', 'manifests', p_id, NULL, jsonb_build_object('resi', n, 'catatan', nt));
  RETURN jsonb_build_object('status', 'UNLOADED', 'resi', n);
END $$;

-- Otomatis: begitu resi terakhir diterima (atau dibatalkan), manifest ke kota tanpa petugas ditutup.
CREATE OR REPLACE FUNCTION public._manifest_tutup_otomatis() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.manifests m SET status = 'UNLOADED', arrived_at = coalesce(m.arrived_at, now()), unloaded_at = now(),
      unload_note = 'Ditutup otomatis: semua resi sudah selesai'
   WHERE m.status IN ('IN_TRANSIT','ARRIVED')
     AND (m.id = NEW.manifest_id OR m.id IN (SELECT mi.manifest_id FROM public.manifest_items mi
           JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE i.shipment_id = NEW.id))
     AND public._tanpa_petugas_gudang(m.dest_id)
     AND NOT EXISTS (SELECT 1 FROM public.shipments x WHERE x.id IN (SELECT _rd.idr FROM public._resi_di(m.id) _rd(idr))
           AND x.status NOT IN ('DELIVERED','CANCELLED'));
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._manifest_tutup_otomatis() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS manifest_tutup_otomatis ON public.shipments;
CREATE TRIGGER manifest_tutup_otomatis AFTER UPDATE OF status ON public.shipments
  FOR EACH ROW WHEN (old.status IS DISTINCT FROM new.status AND new.status IN ('DELIVERED','CANCELLED'))
  EXECUTE FUNCTION public._manifest_tutup_otomatis();

-- Kelompok "lewat hub": hanya muncul bila ada barang untuk kota lain yang singgah di hub itu.
CREATE OR REPLACE FUNCTION public.manifest_siap_lewat_hub() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch();
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  RETURN coalesce((
    SELECT jsonb_agg(g ORDER BY g->>'kota', g->>'mode') FROM (
      SELECT jsonb_build_object('dest', h.code, 'kota', h.city, 'mode', s.mode, 'resi', count(*),
        'kg', coalesce(sum((SELECT sum(i.weight_kg) FROM public.shipment_items i WHERE i.shipment_id = s.id)), 0),
        'isi', string_agg(DISTINCT d.city, ', ' ORDER BY d.city)) AS g
      FROM public.shipments s
      JOIN public.branches_partners d ON d.id = s.dest_id
      JOIN public.branches_partners h ON h.status = 'ACTIVE' AND h.id IS DISTINCT FROM b
        AND (d.id = h.id OR d.transit_hub_id = h.id AND coalesce(s.extra->>'fclLangsung', '') <> 'true')
      WHERE s.status = 'SORTED_INVOICED' AND s.manifest_id IS NULL AND (s.origin_qc_status = 'LOLOS' OR s.leg_from_id IS NOT NULL)
        AND coalesce(s.leg_from_id, s.origin_id) = b
        AND NOT EXISTS (SELECT 1 FROM public.shipment_issues x WHERE x.shipment_id = s.id AND x.status = 'OPEN')
      GROUP BY h.code, h.city, s.mode
      HAVING bool_or(d.id <> h.id)
    ) q), '[]'::jsonb);
END $$;

-- manifest_otomatis mendapat pilihan p_lewat_hub (bawaan: tidak, perilaku lama tetap).
DO $$
DECLARE d text; n text;
  syarat_lama text := 's.dest_id = did AND s.mode = p_mode';
  syarat_baru text := '(s.dest_id = did OR p_lewat_hub AND coalesce(s.extra->>''fclLangsung'', '''') <> ''true'' AND EXISTS (SELECT 1 FROM public.branches_partners t WHERE t.id = s.dest_id AND t.transit_hub_id = did)) AND s.mode = p_mode';
BEGIN
  d := pg_get_functiondef('public.manifest_otomatis(text,text)'::regprocedure);
  n := replace(replace(d, syarat_lama, syarat_baru), 'p_dest text, p_mode text)', 'p_dest text, p_mode text, p_lewat_hub boolean DEFAULT false)');
  IF n = d OR position('p_lewat_hub boolean' IN n) = 0 OR position(syarat_lama IN replace(n, syarat_baru, '')) > 0 THEN
    RAISE EXCEPTION 'Pola manifest_otomatis tidak ditemukan.'; END IF;
  DROP FUNCTION public.manifest_otomatis(text, text);
  EXECUTE n;
END $$;

REVOKE ALL ON FUNCTION public.mv_manifest_bisa_tutup(uuid), public.mv_manifest_tutup(uuid, text), public.manifest_siap_lewat_hub(), public.manifest_otomatis(text, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mv_manifest_bisa_tutup(uuid), public.mv_manifest_tutup(uuid, text), public.manifest_siap_lewat_hub(), public.manifest_otomatis(text, text, boolean) TO authenticated;

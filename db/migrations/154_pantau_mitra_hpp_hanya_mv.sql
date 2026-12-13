-- 154: (1) HPP/biaya manifest hanya MV (Finance, Kepala Gudang, Kasir hanya melihat). (2) Serah SJ ke vendor mitra + pantauan mitra sampai SJ kembali.
CREATE OR REPLACE FUNCTION public.manifest_cost_add(p_manifest uuid, p_kind text, p_amount bigint, p_vendor text, p_note text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; m public.manifests; cid uuid;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','MV']);
  SELECT * INTO m FROM public.manifests WHERE id = p_manifest;
  IF NOT FOUND THEN RAISE EXCEPTION 'Manifest tidak ditemukan.'; END IF;
  IF r = 'MV' AND m.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Biaya hanya dicatat oleh Divisi MV cabang asal manifest.' USING ERRCODE = '42501'; END IF;
  IF p_kind NOT IN ('KAPAL','ARMADA','PELABUHAN','BONGKAR_MUAT','LAINNYA') THEN RAISE EXCEPTION 'Jenis biaya tidak dikenal.'; END IF;
  IF p_amount IS NULL OR p_amount <= 0 THEN RAISE EXCEPTION 'Isi jumlah biaya (lebih dari nol).'; END IF;
  IF length(coalesce(p_vendor, '')) > 120 OR length(coalesce(p_note, '')) > 300 THEN RAISE EXCEPTION 'Keterangan terlalu panjang.'; END IF;
  INSERT INTO public.manifest_costs(manifest_id, kind, amount, vendor, note, recorded_by) VALUES (p_manifest, p_kind, p_amount, nullif(trim(p_vendor), ''), nullif(trim(p_note), ''), auth.uid()) RETURNING id INTO cid;
  PERFORM public.log_audit('manifest_cost_add', 'manifest_costs', cid, NULL, jsonb_build_object('manifest', m.code, 'kind', p_kind, 'amount', p_amount));
  RETURN jsonb_build_object('id', cid);
END $$;

CREATE OR REPLACE FUNCTION public.manifest_cost_delete(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; c public.manifest_costs; m public.manifests;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','MV']);
  SELECT * INTO c FROM public.manifest_costs WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Biaya tidak ditemukan.'; END IF;
  SELECT * INTO m FROM public.manifests WHERE id = c.manifest_id;
  IF r = 'MV' AND m.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Biaya hanya dikelola Divisi MV cabang asal manifest.' USING ERRCODE = '42501'; END IF;
  DELETE FROM public.manifest_costs WHERE id = p_id;
  PERFORM public.log_audit('manifest_cost_delete', 'manifest_costs', p_id, jsonb_build_object('kind', c.kind, 'amount', c.amount, 'manifest', m.code), NULL);
  RETURN jsonb_build_object('ok', true);
END $$;

DO $$ DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.manifest_costs_get(uuid)'::regprocedure);
  IF position($p$r IN ('FINANCE','HUB_MANAGER'),$p$ IN d) = 0 THEN RAISE EXCEPTION 'pola bolehCatat tidak ditemukan'; END IF;
  n := replace(d, $p$r IN ('FINANCE','HUB_MANAGER'),$p$, $p$r = 'MV',$p$);
  EXECUTE n;
END $$;

-- serah SJ ke vendor mitra
ALTER TABLE public.shipment_allocations ADD COLUMN IF NOT EXISTS sj_serah_at timestamptz, ADD COLUMN IF NOT EXISTS sj_serah_ke text, ADD COLUMN IF NOT EXISTS sj_serah_oleh uuid REFERENCES public.users(id);

CREATE OR REPLACE FUNCTION public.mv_sj_serah(p_alloc uuid, p_ke text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.shipment_allocations; ke text := btrim(coalesce(p_ke, ''));
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','MV']);
  SELECT * INTO a FROM public.shipment_allocations WHERE id = p_alloc FOR UPDATE;
  IF NOT FOUND OR NOT public._mv_scope(a.branch_id) THEN RAISE EXCEPTION 'Alokasi tidak ditemukan atau bukan tanggung jawab cabang Anda.' USING ERRCODE = '42501'; END IF;
  IF a.vendor_id IS NULL THEN RAISE EXCEPTION 'Surat jalan hanya diserahkan ke vendor mitra. Pilih vendor dulu.'; END IF;
  IF a.sj_serah_at IS NOT NULL THEN RAISE EXCEPTION 'Surat jalan sudah diserahkan ke vendor.'; END IF;
  IF a.mode = 'DARAT' AND a.status NOT IN ('HPP_DIISI') THEN RAISE EXCEPTION 'Isi HPP dulu sebelum menyerahkan surat jalan ke vendor.'; END IF;
  IF a.status NOT IN ('VENDOR_DIPILIH','HPP_DIISI') THEN RAISE EXCEPTION 'Status alokasi % tidak bisa menyerahkan surat jalan.', a.status; END IF;
  IF length(ke) < 2 OR length(ke) > 80 THEN RAISE EXCEPTION 'Isi nama penerima surat jalan di vendor (2 sampai 80 huruf).'; END IF;
  UPDATE public.shipment_allocations SET sj_serah_at = now(), sj_serah_ke = ke, sj_serah_oleh = auth.uid(), status = 'BERANGKAT', updated_at = now() WHERE id = a.id;
  PERFORM public.log_audit('mv_sj_serah', 'shipment_allocations', a.id, NULL, jsonb_build_object('penerima', ke));
  RETURN jsonb_build_object('id', a.id);
END $$;
REVOKE ALL ON FUNCTION public.mv_sj_serah(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mv_sj_serah(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.mv_mitra_pantau(p_branch uuid DEFAULT NULL, p_tahap text DEFAULT NULL, p_q text DEFAULT NULL, p_limit int DEFAULT 150) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','MV','MV_MASTER','FINANCE']);
  RETURN (WITH base AS (
    SELECT a.id AS aid, s.id AS sid, s.resi_no, o.city AS asal, d.city AS tujuan, a.mode, a.status AS astatus, v.name AS vendor, v.phone, a.driver_name, a.vehicle_plate, a.hpp, a.sj_serah_at, a.sj_serah_ke,
      sr.status AS sj_status, sr.due_at, sr.received_at,
      CASE WHEN sr.status IN ('DITERIMA_MV','DISERAHKAN_FINANCE') OR a.status = 'SELESAI' THEN 'SJ_KEMBALI'
           WHEN a.status = 'TIBA' THEN 'TIBA'
           WHEN a.status = 'BERANGKAT' THEN 'DI_VENDOR'
           ELSE 'BELUM_SERAH' END AS tahap,
      (sr.due_at IS NOT NULL AND sr.due_at < now() AND sr.status IN ('BELUM_KEMBALI','DALAM_PERJALANAN_BALIK','BERMASALAH')) AS terlambat
    FROM public.shipment_allocations a
    JOIN public.shipments s ON s.id = a.shipment_id AND s.status <> 'CANCELLED'
    JOIN public.branches_partners o ON o.id = s.origin_id JOIN public.branches_partners d ON d.id = s.dest_id
    JOIN public.vendors v ON v.id = a.vendor_id
    LEFT JOIN public.sj_returns sr ON sr.shipment_id = a.shipment_id
    WHERE public._mv_scope(a.branch_id) AND NOT a.internal_fleet AND (p_branch IS NULL OR a.branch_id = p_branch)
      AND (p_q IS NULL OR p_q = '' OR s.resi_no ILIKE '%' || p_q || '%' OR v.name ILIKE '%' || p_q || '%'))
  SELECT jsonb_build_object(
    'counts', jsonb_build_object('BELUM_SERAH', count(*) FILTER (WHERE tahap = 'BELUM_SERAH'), 'DI_VENDOR', count(*) FILTER (WHERE tahap = 'DI_VENDOR'), 'TIBA', count(*) FILTER (WHERE tahap = 'TIBA'), 'SJ_KEMBALI', count(*) FILTER (WHERE tahap = 'SJ_KEMBALI'), 'TERLAMBAT', count(*) FILTER (WHERE terlambat)),
    'items', coalesce((SELECT jsonb_agg(jsonb_build_object('allocId', aid, 'shipmentId', sid, 'resiNo', resi_no, 'asal', asal, 'tujuan', tujuan, 'mode', mode, 'tahap', tahap, 'vendor', vendor, 'telepon', phone, 'sopir', driver_name, 'plat', vehicle_plate,
        'hpp', hpp, 'serahAt', sj_serah_at, 'serahKe', sj_serah_ke, 'sjStatus', sj_status, 'jatuhTempo', due_at, 'diterimaAt', received_at, 'terlambat', terlambat) ORDER BY terlambat DESC, coalesce(sj_serah_at, now()) ASC)
      FROM (SELECT * FROM base WHERE coalesce(p_tahap, '') = '' OR (p_tahap = 'TERLAMBAT' AND terlambat) OR tahap = p_tahap LIMIT least(greatest(p_limit, 1), 300)) z), '[]'::jsonb))
  FROM base);
END $$;
REVOKE ALL ON FUNCTION public.mv_mitra_pantau(uuid, text, text, int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mv_mitra_pantau(uuid, text, text, int) TO authenticated;

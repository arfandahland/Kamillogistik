-- Resi terusan: dari cabang transit (mis. Makassar) barang diteruskan ke kota akhir (mis. Mamuju) dengan NOMOR RESI BARU
-- yang tertaut ke resi induk. Resi induk ditutup dengan catatan nomor resi terusan; jejak pelacakan keduanya saling menyebut.
-- Alur "teruskan tetap satu resi" (shipment_forward) tidak diubah.
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.shipments(id);
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS forward_fee bigint NOT NULL DEFAULT 0 CHECK (forward_fee >= 0);
CREATE INDEX IF NOT EXISTS shipments_parent_idx ON public.shipments(parent_id) WHERE parent_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.shipment_forward_child(p_id uuid, p_next uuid, p_mode text, p_fee bigint DEFAULT 0, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; s public.shipments; here text; oc text; dc text; nxt text; ts timestamptz; seqn int; body text; resi text; sid uuid; k int;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','HUB_MANAGER','MITRA_POS']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
  IF r <> 'SUPER_ADMIN' AND s.dest_id IS DISTINCT FROM public.my_branch() THEN
    RAISE EXCEPTION 'Resi hanya bisa diteruskan oleh Kasir atau Kepala gudang tempat barang berada.' USING ERRCODE = '42501'; END IF;
  IF s.status <> 'AT_DEST_HUB' OR s.closed_at IS NOT NULL THEN RAISE EXCEPTION 'Resi terusan hanya bisa dibuat setelah barang tiba dan dibongkar di cabang ini.'; END IF;
  IF p_mode NOT IN ('LAUT','UDARA','DARAT') THEN RAISE EXCEPTION 'Pilih jalur penerusan: laut, udara, atau darat.'; END IF;
  IF p_next IS NULL OR p_next = s.dest_id THEN RAISE EXCEPTION 'Pilih kota tujuan akhir yang berbeda dari cabang ini.'; END IF;
  IF coalesce(p_fee, 0) < 0 OR coalesce(p_fee, 0) > 1000000000 THEN RAISE EXCEPTION 'Biaya penerusan tidak valid.'; END IF;
  IF length(coalesce(p_note, '')) > 300 THEN RAISE EXCEPTION 'Catatan terlalu panjang.'; END IF;
  IF EXISTS (SELECT 1 FROM public.shipments c WHERE c.parent_id = p_id) THEN RAISE EXCEPTION 'Resi ini sudah punya resi terusan.'; END IF;
  IF EXISTS (SELECT 1 FROM public.shipment_issues i WHERE i.shipment_id = p_id AND i.status = 'OPEN') THEN RAISE EXCEPTION 'Masih ada kendala yang belum selesai pada resi ini.'; END IF;
  SELECT name, code INTO nxt, dc FROM public.branches_partners WHERE id = p_next AND status = 'ACTIVE';
  IF NOT FOUND THEN RAISE EXCEPTION 'Kota tujuan tidak ditemukan.'; END IF;
  SELECT name, code INTO here, oc FROM public.branches_partners WHERE id = s.dest_id;
  ts := now() AT TIME ZONE 'Asia/Makassar';
  INSERT INTO public.resi_counters(scope, day, n) VALUES ('R-' || oc, ts::date, 1)
  ON CONFLICT (scope, day) DO UPDATE SET n = public.resi_counters.n + 1 RETURNING n INTO seqn;
  body := 'KML-' || oc || '-' || dc || '-' || CASE p_mode WHEN 'UDARA' THEN 'U' WHEN 'DARAT' THEN 'D' ELSE 'L' END || 'T'
          || '-' || to_char(ts, 'YYMMDD') || '-' || to_char(ts, 'HH24MI') || '-' || lpad(seqn::text, 4, '0');
  resi := body || '-' || public.resi_check(body);
  INSERT INTO public.shipments(resi_no, segment, origin_id, dest_id, sender_name, sender_phone, receiver_name, receiver_phone, receiver_address, created_by,
                               pickup_type, mode, company_id, dest_province, dest_regency, dest_district, dest_village, dest_area_code, vehicle,
                               contents, declared_value, packaging, fragile, extra, status, parent_id, forward_fee, current_holder_user_id)
  VALUES (resi, s.segment, s.dest_id, p_next, s.sender_name, s.sender_phone, s.receiver_name, s.receiver_phone, s.receiver_address, auth.uid(),
          'DROPOFF', p_mode, s.company_id, s.dest_province, s.dest_regency, s.dest_district, s.dest_village, s.dest_area_code, s.vehicle,
          s.contents, s.declared_value, s.packaging, s.fragile, (coalesce(s.extra, '{}'::jsonb) - 'biayaLain') || jsonb_build_object('terusanDari', s.resi_no) || CASE WHEN coalesce(p_fee, 0) > 0 THEN jsonb_build_object('biayaLain', jsonb_build_array(jsonb_build_object('ket', 'Biaya penerusan daerah', 'jumlah', p_fee))) ELSE '{}'::jsonb END, 'SORTED_INVOICED', p_id, coalesce(p_fee, 0), auth.uid())
  RETURNING id INTO sid;
  FOR k IN 1..greatest(1, (SELECT count(*) FROM public.shipment_items WHERE shipment_id = p_id)) LOOP
    INSERT INTO public.shipment_items(shipment_id, barcode, condition_note) VALUES (sid, resi || '-' || lpad(k::text, 2, '0'), NULL);
  END LOOP;
  INSERT INTO public.tracking_logs(shipment_id, status, location, user_id) VALUES (sid, 'CREATED', here, auth.uid());
  PERFORM public.manifest_log(sid, 'SORTED_INVOICED', here, 'Resi terusan dari ' || s.resi_no || ' · ' || here || ' → ' || nxt || ' lewat ' || lower(p_mode));
  UPDATE public.shipments SET closed_at = now(), closed_by = auth.uid(),
         close_note = 'Diteruskan sebagai resi terusan ' || resi || ' ke ' || nxt || coalesce(' · ' || nullif(trim(p_note), ''), ''), updated_at = now() WHERE id = p_id;
  PERFORM public.manifest_log(p_id, 'AT_DEST_HUB', here, 'Diteruskan dengan resi terusan ' || resi || ' ke ' || nxt);
  PERFORM public.log_audit('shipment_forward_child', 'shipments', p_id, NULL, jsonb_build_object('induk', s.resi_no, 'terusan', resi, 'ke', nxt, 'mode', p_mode, 'biaya', coalesce(p_fee, 0)));
  RETURN jsonb_build_object('ok', true, 'id', sid, 'resiNo', resi);
END $$;
REVOKE ALL ON FUNCTION public.shipment_forward_child(uuid,uuid,text,bigint,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.shipment_forward_child(uuid,uuid,text,bigint,text) TO authenticated;

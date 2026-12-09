-- 117: Penempatan gudang (G1/G2), QC tujuan, dan bypass PIC pelabuhan. Hanya menambah; alur resi yang berjalan tidak berubah.
--  Akses lewat fungsi SECURITY DEFINER; tabel tetap tertutup. Cabang selalu dari akun (my_branch), bukan dari parameter.
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS placed_at timestamptz;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS qc_status text CHECK (qc_status IN ('LOLOS','RUSAK','KURANG'));
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS qc_note text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS bypass_reason text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS bypass_by uuid REFERENCES public.users(id);

-- Papan gudang: kartu per gudang, antrean pending penempatan, antrean QC. Arah: LOKAL bila kota tujuan = kota cabang ini.
CREATE OR REPLACE FUNCTION public.gudang_papan() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE br uuid := public.my_branch(); kota text;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','WAREHOUSE','DEPO']);
  SELECT city INTO kota FROM public.branches_partners WHERE id = br;
  RETURN jsonb_build_object(
    'kota', kota,
    'gudang', coalesce((SELECT jsonb_agg(jsonb_build_object('id', w.id, 'nama', w.name,
        'koli', (SELECT count(*) FROM public.shipment_items i JOIN public.shipments s ON s.id = i.shipment_id WHERE s.warehouse_id = w.id AND s.closed_at IS NULL),
        'resi', (SELECT count(*) FROM public.shipments s WHERE s.warehouse_id = w.id AND s.closed_at IS NULL)) ORDER BY w.sort_order)
      FROM public.warehouses w WHERE w.branch_id = br AND w.is_active), '[]'::jsonb),
    'pending', coalesce((SELECT jsonb_agg(x ORDER BY x->>'resiNo') FROM (
      SELECT jsonb_build_object('id', s.id, 'resiNo', s.resi_no, 'regency', s.dest_regency,
        'arah', CASE WHEN lower(coalesce(s.dest_regency, '')) LIKE '%' || lower(kota) || '%' THEN 'LOKAL' ELSE 'TRANSIT' END,
        'koli', (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id)) AS x
      FROM public.shipments s WHERE s.placement_status = 'PENDING_PENEMPATAN' AND s.closed_at IS NULL
        AND s.status IN ('AT_DEST_HUB','AT_ORIGIN_HUB','ARRIVED_DEST_PORT') AND s.dest_id = br) q), '[]'::jsonb),
    'qc', coalesce((SELECT jsonb_agg(jsonb_build_object('id', s.id, 'resiNo', s.resi_no, 'gudang', w.name,
        'koli', (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id), 'qc', s.qc_status) ORDER BY s.resi_no)
      FROM public.shipments s LEFT JOIN public.warehouses w ON w.id = s.warehouse_id
      WHERE s.placement_status = 'DITEMPATKAN' AND s.qc_status IS NULL AND s.closed_at IS NULL AND s.dest_id = br), '[]'::jsonb));
END $$;

-- Tempatkan banyak resi sekaligus ke satu gudang di cabang sendiri.
CREATE OR REPLACE FUNCTION public.gudang_tempatkan(p_ids uuid[], p_gudang uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE br uuid := public.my_branch(); n int;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','WAREHOUSE']);
  IF coalesce(array_length(p_ids, 1), 0) = 0 THEN RAISE EXCEPTION 'Pilih minimal satu resi.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.warehouses WHERE id = p_gudang AND branch_id = br AND is_active) THEN RAISE EXCEPTION 'Gudang bukan milik cabang Anda.'; END IF;
  UPDATE public.shipments SET warehouse_id = p_gudang, placement_status = 'DITEMPATKAN', placed_at = now(), updated_at = now()
   WHERE id = ANY (p_ids) AND dest_id = br AND placement_status = 'PENDING_PENEMPATAN' AND closed_at IS NULL;
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n = 0 THEN RAISE EXCEPTION 'Tidak ada resi yang bisa ditempatkan (bukan tujuan cabang ini atau sudah ditempatkan).'; END IF;
  PERFORM public.log_audit('gudang_tempatkan', 'shipments', NULL, NULL, jsonb_build_object('gudang', p_gudang, 'jumlah', n));
  RETURN jsonb_build_object('ok', true, 'jumlah', n);
END $$;

-- QC tujuan: LOLOS, RUSAK (catatan wajib), KURANG (catatan wajib). Tetap satu resi awal; hasil juga masuk riwayat pemeriksaan.
CREATE OR REPLACE FUNCTION public.gudang_qc(p_id uuid, p_hasil text, p_catatan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE br uuid := public.my_branch(); s public.shipments;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','WAREHOUSE']);
  IF p_hasil NOT IN ('LOLOS','RUSAK','KURANG') THEN RAISE EXCEPTION 'Hasil QC tidak dikenal.'; END IF;
  IF p_hasil <> 'LOLOS' AND coalesce(length(trim(p_catatan)), 0) < 3 THEN RAISE EXCEPTION 'Jelaskan kondisi barang di catatan.'; END IF;
  SELECT * INTO s FROM public.shipments WHERE id = p_id AND dest_id = br AND closed_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan di cabang ini.'; END IF;
  IF s.placement_status <> 'DITEMPATKAN' THEN RAISE EXCEPTION 'Tempatkan resi ke gudang dulu sebelum QC.'; END IF;
  UPDATE public.shipments SET qc_status = p_hasil, qc_note = nullif(trim(p_catatan), ''), placement_status = 'SIAP_KIRIM', updated_at = now() WHERE id = p_id;
  INSERT INTO public.shipment_inspections(shipment_id, stage, contents, packaging, conditions, note, reported_by)
  VALUES (p_id, 'DEST_HUB', 'QC tujuan', '-', ARRAY[CASE p_hasil WHEN 'LOLOS' THEN 'BAIK' WHEN 'RUSAK' THEN 'RUSAK' ELSE 'KURANG KOLI' END], nullif(trim(p_catatan), ''), auth.uid());
  PERFORM public.log_audit('gudang_qc', 'shipments', p_id, NULL, jsonb_build_object('hasil', p_hasil));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Bypass PIC pelabuhan: lewati penempatan, langsung siap kirim, wajib beralasan dan tercatat.
CREATE OR REPLACE FUNCTION public.pic_bypass(p_id uuid, p_alasan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE br uuid := public.my_branch();
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  IF coalesce(length(trim(p_alasan)), 0) < 5 THEN RAISE EXCEPTION 'Alasan bypass wajib diisi (minimal 5 huruf).'; END IF;
  UPDATE public.shipments SET placement_status = 'SIAP_KIRIM', bypass_reason = trim(p_alasan), bypass_by = auth.uid(), updated_at = now()
   WHERE id = p_id AND dest_id = br AND placement_status = 'PENDING_PENEMPATAN' AND closed_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan atau sudah ditempatkan.'; END IF;
  PERFORM public.log_audit('pic_bypass', 'shipments', p_id, NULL, jsonb_build_object('alasan', trim(p_alasan)));
  RETURN jsonb_build_object('ok', true);
END $$;

DO $$ DECLARE f text; BEGIN
  FOREACH f IN ARRAY ARRAY['gudang_papan()','gudang_tempatkan(uuid[],uuid)','gudang_qc(uuid,text,text)','pic_bypass(uuid,text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;

-- 181: bongkar di gudang tujuan: pindai 1 label, lalu atur jumlah koli resi itu yang benar-benar turun (balon). p_qty NULL = hanya lihat info.
CREATE OR REPLACE FUNCTION public.manifest_unload_resi(p_id uuid, p_code text, p_qty int DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; m public.manifests; c text := upper(regexp_replace(trim(coalesce(p_code, '')), '[\s_./\\]+', '-', 'g')); sh public.shipments; total int; got int; mt int; ms int; kota text;
BEGIN
  r := public.require_role(ARRAY['HUB_MANAGER','WAREHOUSE']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.dest_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan untuk gudang Anda.'; END IF;
  IF m.status <> 'ARRIVED' THEN RAISE EXCEPTION 'Manifest belum tiba atau sudah selesai dibongkar. Status sekarang %.', m.status; END IF;
  IF m.pending_to_user IS NOT NULL OR (r = 'WAREHOUSE' AND m.holder_user_id IS DISTINCT FROM auth.uid()) THEN
    RAISE EXCEPTION 'Manifest belum diserahkan kepada Anda. Terima dulu serah terimanya.'; END IF;
  SELECT s.* INTO sh FROM public.shipments s WHERE s.manifest_id = p_id AND (s.resi_no = c OR EXISTS (SELECT 1 FROM public.shipment_items i WHERE i.shipment_id = s.id AND i.barcode = c)) LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'Barang ini TIDAK ada di manifest ini. Pisahkan dan laporkan ke kepala gudang.'; END IF;
  SELECT count(*) INTO total FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = p_id AND i.shipment_id = sh.id;
  IF p_qty IS NOT NULL THEN
    IF p_qty < 0 OR p_qty > total THEN RAISE EXCEPTION 'Jumlah koli harus antara 0 dan %.', total; END IF;
    UPDATE public.manifest_items mi SET unload_scanned_at = CASE WHEN x.rn <= p_qty THEN coalesce(mi.unload_scanned_at, now()) ELSE NULL END
    FROM (SELECT mi2.shipment_item_id, row_number() OVER (ORDER BY i2.barcode) rn FROM public.manifest_items mi2 JOIN public.shipment_items i2 ON i2.id = mi2.shipment_item_id WHERE mi2.manifest_id = p_id AND i2.shipment_id = sh.id) x
    WHERE mi.manifest_id = p_id AND mi.shipment_item_id = x.shipment_item_id;
    PERFORM public.log_audit('manifest_unload_resi', 'manifests', p_id, NULL, jsonb_build_object('resi', sh.resi_no, 'turun', p_qty, 'dari', total));
  END IF;
  SELECT count(*) INTO got FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = p_id AND i.shipment_id = sh.id AND mi.unload_scanned_at IS NOT NULL;
  SELECT count(*), count(unload_scanned_at) INTO mt, ms FROM public.manifest_items WHERE manifest_id = p_id;
  SELECT city INTO kota FROM public.branches_partners WHERE id = m.dest_id;
  RETURN jsonb_build_object('resi', sh.resi_no, 'penerima', sh.receiver_name, 'koli', total, 'turun', got, 'scanned', ms, 'expected', mt, 'kota', kota, 'tujuan', coalesce(sh.dest_regency, ''),
    'arah', CASE WHEN lower(coalesce(sh.dest_regency, '')) LIKE '%' || lower(coalesce(kota, '~')) || '%' THEN 'LOKAL' ELSE 'TRANSIT' END);
END $$;
REVOKE ALL ON FUNCTION public.manifest_unload_resi(uuid,text,int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_unload_resi(uuid,text,int) TO authenticated;

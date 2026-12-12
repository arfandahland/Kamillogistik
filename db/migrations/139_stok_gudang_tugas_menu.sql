-- 139: Daftar stok Kepala Gudang + penanda tugas menunggu di menu semua peran (arahan pemilik, 12 Des 2026).

-- Daftar stok gudang cabang: tiap resi dengan kelompoknya.
--   proses_saya  : menunggu diterima/diukur/QC oleh Kepala Gudang
--   menunggu_ops : sudah QC, siap muat, belum diambil manifest (menunggu Kepala Operasional/Kasir)
--   dalam_proses : sudah masuk manifest atau dimuat, belum berangkat
--   selesai      : sudah berangkat dari gudang ini (14 hari terakhir)
--   tiba         : barang tiba di gudang ini sebagai tujuan
CREATE OR REPLACE FUNCTION public.gudang_stok() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch(); today date := (now() AT TIME ZONE 'Asia/Makassar')::date;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER']);
  IF b IS NULL THEN RETURN jsonb_build_object('rows', '[]'::jsonb, 'gudang', '[]'::jsonb); END IF;
  RETURN jsonb_build_object(
    'hari', today,
    'rows', coalesce((SELECT jsonb_agg(to_jsonb(z) ORDER BY z."urut" DESC) FROM (
      SELECT s.id, s.resi_no AS "resiNo", s.receiver_name AS receiver, d.city AS tujuan, s.status, s.origin_qc_status AS qc,
        s.origin_qc_at AS "qcAt", (s.origin_qc_at AT TIME ZONE 'Asia/Makassar')::date = today AS "hariIni",
        (SELECT w.name FROM public.warehouses w WHERE w.id = s.origin_warehouse_id) AS gudang, m.code AS manifest,
        (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id)::int AS koli,
        (SELECT coalesce(sum(i.weight_kg), 0) FROM public.shipment_items i WHERE i.shipment_id = s.id) AS kg,
        (SELECT coalesce(sum(i.l_cm * i.w_cm * i.h_cm), 0) / 1000000.0 FROM public.shipment_items i WHERE i.shipment_id = s.id AND i.l_cm IS NOT NULL AND i.w_cm IS NOT NULL AND i.h_cm IS NOT NULL) AS cbm,
        CASE
          WHEN public._perlu_proses_asal(s) THEN 'proses_saya'
          WHEN s.origin_id = b AND s.status = 'SORTED_INVOICED' AND s.manifest_id IS NULL THEN 'menunggu_ops'
          WHEN s.origin_id = b AND s.status IN ('SORTED_INVOICED','LOADED') THEN 'dalam_proses'
          WHEN s.origin_id = b THEN 'selesai'
          ELSE 'tiba' END AS grup,
        coalesce(s.origin_qc_at, s.updated_at) AS "urut"
      FROM public.shipments s JOIN public.branches_partners d ON d.id = s.dest_id LEFT JOIN public.manifests m ON m.id = s.manifest_id
      WHERE s.closed_at IS NULL AND s.status NOT IN ('CANCELLED','EXCEPTION')
        AND ((s.origin_id = b AND (s.status IN ('CREATED','PICKED_UP','AT_ORIGIN_HUB','SORTED_INVOICED','LOADED') OR s.updated_at > now() - interval '14 days'))
          OR (s.dest_id = b AND s.status IN ('ARRIVED_DEST_PORT','AT_DEST_HUB')))
        AND NOT (s.origin_id = b AND s.status = 'CREATED' AND s.pickup_type = 'PICKUP')
      ORDER BY coalesce(s.origin_qc_at, s.updated_at) DESC LIMIT 400) z), '[]'::jsonb),
    'gudang', coalesce((SELECT jsonb_agg(jsonb_build_object('nama', w.name, 'koli', (SELECT count(*) FROM public.shipment_items i JOIN public.shipments s ON s.id = i.shipment_id WHERE s.origin_warehouse_id = w.id AND s.origin_id = b AND s.status IN ('SORTED_INVOICED') AND s.manifest_id IS NULL),
        'resi', (SELECT count(*) FROM public.shipments s WHERE s.origin_warehouse_id = w.id AND s.origin_id = b AND s.status = 'SORTED_INVOICED' AND s.manifest_id IS NULL)) ORDER BY w.sort_order, w.name)
      FROM public.warehouses w WHERE w.branch_id = b AND w.is_active), '[]'::jsonb));
END $$;

-- Tugas yang menunggu penyelesaian per peran. Dipakai penanda angka di menu dan strip "Perlu diselesaikan".
-- Hasil: larik {href, t, n, ket}; hanya yang n > 0.
CREATE OR REPLACE FUNCTION public.menu_tertunda() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text := public.my_role(); b uuid := public.my_branch(); res jsonb := '[]'::jsonb; n int;
BEGIN
  IF r IS NULL THEN RETURN res; END IF;
  -- semua peran: serah terima yang menunggu konfirmasi saya
  SELECT count(*) INTO n FROM public.handover_events WHERE to_user_id = auth.uid() AND state = 'PENDING_ACK';
  IF n > 0 THEN res := res || jsonb_build_array(jsonb_build_object('href', '/app/serah', 't', 'Serah terima menunggu Anda', 'n', n, 'ket', 'Terima atau tolak barang yang diserahkan kepada Anda')); END IF;

  IF r = 'HUB_MANAGER' AND b IS NOT NULL THEN
    SELECT count(*) INTO n FROM public.shipments s WHERE public._perlu_proses_asal(s);
    IF n > 0 THEN res := res || jsonb_build_array(jsonb_build_object('href', '/app/pindai', 't', 'Resi menunggu diterima, diukur, dan QC', 'n', n, 'ket', 'Buka Pindai, proses satu per satu')); END IF;
    SELECT count(*) INTO n FROM public.shipments s WHERE s.dest_id = b AND s.closed_at IS NULL AND s.status IN ('ARRIVED_DEST_PORT','AT_DEST_HUB') AND s.placement_status IN ('PENDING_PENEMPATAN','DITEMPATKAN');
    IF n > 0 THEN res := res || jsonb_build_array(jsonb_build_object('href', '/app/gudang', 't', 'Barang tiba menunggu penempatan atau QC', 'n', n, 'ket', 'Buka Gudang')); END IF;
  ELSIF r = 'KEPALA_OPS' THEN
    SELECT count(*) INTO n FROM public.manifests m WHERE m.type = 'MASTER' AND m.status = 'SEALED' AND m.pic_user_id IS NULL AND (b IS NULL OR m.origin_id = b);
    IF n > 0 THEN res := res || jsonb_build_array(jsonb_build_object('href', '/app/operasi', 't', 'Manifest siap kirim belum diserahkan ke PIC', 'n', n, 'ket', 'Serahkan ke PIC kontainer atau curah')); END IF;
    SELECT count(*) INTO n FROM public.shipments s WHERE s.origin_id = b AND s.status = 'SORTED_INVOICED' AND s.manifest_id IS NULL AND s.origin_qc_status IS NOT NULL;
    IF n > 0 THEN res := res || jsonb_build_array(jsonb_build_object('href', '/app/operasi', 't', 'Resi stok siap muat belum dimanifestkan', 'n', n, 'ket', 'Resi sudah ditimbang dan QC, tinggal diproses')); END IF;
  ELSIF r = 'MITRA_POS' AND b IS NOT NULL THEN
    SELECT count(*) INTO n FROM public.shipments s WHERE s.origin_id = b AND s.status = 'SORTED_INVOICED' AND s.manifest_id IS NULL AND s.origin_qc_status IS NOT NULL;
    IF n > 0 THEN res := res || jsonb_build_array(jsonb_build_object('href', '/app/manifest', 't', 'Resi siap dimanifestkan', 'n', n, 'ket', 'Barang sudah ditimbang dan QC di gudang')); END IF;
  ELSIF r = 'DEPO' THEN
    SELECT count(*) INTO n FROM public.manifests m WHERE m.pic_user_id = auth.uid() AND m.status = 'SEALED';
    IF n > 0 THEN res := res || jsonb_build_array(jsonb_build_object('href', '/app/manifest', 't', 'Manifest diserahkan kepada Anda', 'n', n, 'ket', 'Muat dan berangkatkan')); END IF;
    SELECT count(*) INTO n FROM public.manifests m WHERE m.dest_id = b AND m.status IN ('IN_TRANSIT','ARRIVED');
    IF n > 0 THEN res := res || jsonb_build_array(jsonb_build_object('href', '/app/depo/masuk', 't', 'Manifest akan tiba atau siap dibongkar', 'n', n, 'ket', 'Siapkan penerimaan dan bongkar')); END IF;
  ELSIF r IN ('DISPATCHER','CS_SALES') THEN
    SELECT count(*) INTO n FROM public.pickup_requests WHERE status = 'BARU';
    IF n > 0 THEN res := res || jsonb_build_array(jsonb_build_object('href', '/app/jemput', 't', 'Pesanan jemput baru belum ditangani', 'n', n, 'ket', 'Tindak lanjuti pesanan dari website')); END IF;
  END IF;

  -- kendala pengiriman terbuka untuk peran yang mengelolanya
  IF r IN ('HUB_MANAGER','MITRA_POS','DEPO','KEPALA_CABANG','KEPALA_OPS','DISPATCHER') THEN
    BEGIN
      SELECT coalesce(nullif(public.issue_count()::text, '')::int, 0) INTO n;
    EXCEPTION WHEN OTHERS THEN n := 0; END;
    IF n > 0 THEN res := res || jsonb_build_array(jsonb_build_object('href', '/app/kendala', 't', 'Kendala pengiriman terbuka', 'n', n, 'ket', 'Selesaikan atau teruskan')); END IF;
  END IF;
  RETURN res;
END $$;

REVOKE ALL ON FUNCTION public.gudang_stok() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.menu_tertunda() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.gudang_stok() TO authenticated;
GRANT EXECUTE ON FUNCTION public.menu_tertunda() TO authenticated;

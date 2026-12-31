-- Kota tujuan tanpa cabang/gerai/mitra Kamil: Driver asal hanya memuat ke kapal, lalu vendor mengambil di pelabuhan
-- tujuan. Vendor tidak punya akun; Divisi MV cabang asal yang mencatat semua perkembangannya.
ALTER TABLE public.branches_partners ADD COLUMN IF NOT EXISTS tanpa_gerai boolean NOT NULL DEFAULT false;

INSERT INTO public.branches_partners (type, code, name, city, status, tanpa_gerai)
SELECT 'PELABUHAN', v.code, 'Pelabuhan ' || v.city, v.city, 'ACTIVE', true
FROM (VALUES ('BLP','Balikpapan'),('SMD','Samarinda'),('BDJ','Banjarmasin'),('PNK','Pontianak'),('SMQ','Sampit'),('TRK','Tarakan'),
             ('MDN','Medan'),('BTM','Batam'),('PDG','Padang'),('PKU','Pekanbaru'),('PLM','Palembang'),('DJB','Jambi'),
             ('DPS','Denpasar'),('LOP','Lombok'),('BMU','Bima'),('LBJ','Labuan Bajo'),('MOF','Maumere'),('ENE','Ende'),('WGP','Waingapu'),('KOE','Kupang')) v(code, city)
ON CONFLICT (code) DO NOTHING;

-- Perbandingan penjualan antar cabang MV tidak memuat kota tanpa gerai. (Rekap lain sudah menyaring jenis cabang.)
DO $$
DECLARE f text; d text; n text;
BEGIN
  FOREACH f IN ARRAY ARRAY['mv_sales'] LOOP
    d := pg_get_functiondef(('public.' || f)::regproc);
    n := regexp_replace(d, 'FROM public\.branches_partners (bp|b)\M', 'FROM (SELECT * FROM public.branches_partners WHERE NOT tanpa_gerai) \1', 'g');
    IF n = d THEN RAISE EXCEPTION 'pola % tidak ditemukan', f; END IF;
    EXECUTE n;
  END LOOP;
END $$;

-- Driver: tugas manifest ke kota tanpa gerai selesai begitu barang dimuat.
CREATE OR REPLACE FUNCTION public.driver_manifest_saya() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','DRIVER']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object(
      'id', m.id, 'kode', coalesce(m.code, left(m.id::text, 8)), 'moda', m.mode, 'status', m.status,
      'tujuan', db.name, 'at', m.driver_ditugaskan_at, 'tanpaGerai', coalesce(db.tanpa_gerai, false),
      'resi', coalesce((SELECT jsonb_agg(jsonb_build_object('id', s.id, 'resiNo', s.resi_no) ORDER BY s.resi_no) FROM public.shipments s WHERE s.id IN (SELECT _rd.idr FROM public._resi_di(m.id) _rd(idr))), '[]'::jsonb))
      ORDER BY m.driver_ditugaskan_at DESC)
    FROM public.manifests m LEFT JOIN public.branches_partners db ON db.id = m.dest_id
    WHERE m.driver_user_id = auth.uid() AND m.status IN ('OPEN','SEALED','IN_TRANSIT')
      AND NOT (m.status = 'IN_TRANSIT' AND coalesce(db.tanpa_gerai, false))), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.driver_muat_kapal(p_manifest uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE r text; m public.manifests; d public.branches_partners; s record; oname text; n int := 0;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','DRIVER']);
  SELECT * INTO m FROM public.manifests WHERE id = p_manifest FOR UPDATE;
  IF NOT FOUND OR (r = 'DRIVER' AND m.driver_user_id IS DISTINCT FROM auth.uid()) THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan tugas Anda.'; END IF;
  SELECT * INTO d FROM public.branches_partners WHERE id = m.dest_id;
  IF NOT coalesce(d.tanpa_gerai, false) THEN RAISE EXCEPTION 'Tujuan ini punya cabang penerima. Ikuti alur manifest biasa.'; END IF;
  IF m.mode <> 'LAUT' THEN RAISE EXCEPTION 'Hanya untuk kiriman jalur laut.'; END IF;
  IF m.status = 'OPEN' THEN RAISE EXCEPTION 'Manifest belum disegel. Minta Kasir menyegel manifest dulu.'; END IF;
  IF m.status <> 'SEALED' THEN RAISE EXCEPTION 'Manifest ini sudah berangkat.'; END IF;
  IF m.pic_user_id IS NOT NULL OR m.pending_to_user IS NOT NULL THEN RAISE EXCEPTION 'Manifest ini sedang di tangan PIC. PIC yang menekan Berlayar.'; END IF;
  UPDATE public.manifests SET status = 'IN_TRANSIT', departed_at = now(), departure_at = coalesce(departure_at, now()),
    carrier_name = coalesce((SELECT ss.vessel_name FROM public.sailing_schedules ss WHERE ss.id = m.schedule_id), carrier_name) WHERE id = m.id RETURNING * INTO m;
  SELECT name INTO oname FROM public.branches_partners WHERE id = m.origin_id;
  FOR s IN SELECT id FROM public.shipments WHERE id IN (SELECT _rd.idr FROM public._resi_di(m.id) _rd(idr)) FOR UPDATE LOOP
    UPDATE public.shipments SET status = 'IN_TRANSIT_SEA' WHERE id = s.id;
    PERFORM public.manifest_log(s.id, 'IN_TRANSIT_SEA', oname, 'Dimuat ke kapal' || coalesce(' ' || m.carrier_name, '') || ' · manifest ' || m.code);
    n := n + 1;
  END LOOP;
  DELETE FROM public.vessel_voyages WHERE manifest_id = m.id;
  INSERT INTO public.vessel_voyages(vessel_name, departure_at, eta, manifest_id) VALUES (coalesce(m.carrier_name, '-'), m.departure_at, m.eta, m.id);
  PERFORM public.log_audit('driver_muat_kapal', 'manifests', m.id, NULL, jsonb_build_object('resi', n));
  RETURN jsonb_build_object('status', 'IN_TRANSIT', 'resi', n);
END $$;

CREATE OR REPLACE FUNCTION public.mv_pelabuhan_list() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','MV','MV_MASTER']);
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."dibuat") FROM (
    SELECT s.id, s.resi_no AS "resiNo", s.status, o.city AS asal, d.city AS kota, s.receiver_name AS penerima, s.receiver_phone AS "hpPenerima", s.receiver_address AS alamat,
      (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id) AS koli, public._lunas(s.id) AS lunas, s.created_at AS "dibuat",
      m.id AS "manifestId", m.code AS manifest, m.status AS "manifestStatus", m.carrier_name AS kapal, m.eta,
      a.id AS "allocId", a.status AS "allocStatus", a.hpp, v.name AS vendor, v.phone AS "hpVendor",
      l.location AS lokasi, l.server_ts AS "lokasiAt"
    FROM public.shipments s
    JOIN public.branches_partners d ON d.id = s.dest_id AND d.tanpa_gerai
    JOIN public.branches_partners o ON o.id = s.origin_id
    LEFT JOIN LATERAL (SELECT mm.* FROM public.manifests mm WHERE mm.dest_id = d.id AND s.id IN (SELECT _rd.idr FROM public._resi_di(mm.id) _rd(idr)) ORDER BY mm.created_at DESC LIMIT 1) m ON true
    LEFT JOIN public.shipment_allocations a ON a.shipment_id = s.id AND a.mode = s.mode AND a.leg_no = 1
    LEFT JOIN public.vendors v ON v.id = a.vendor_id
    LEFT JOIN LATERAL (SELECT t.location, t.server_ts FROM public.tracking_logs t WHERE t.shipment_id = s.id ORDER BY t.server_ts DESC, t.id DESC LIMIT 1) l ON true
    WHERE s.status NOT IN ('DELIVERED','CANCELLED') AND s.closed_at IS NULL AND public._mv_scope(s.origin_id)
    ORDER BY s.created_at LIMIT 300) x), '[]'::jsonb);
END $$;

-- Vendor sudah mengambil barang di pelabuhan tujuan. Vendor yang belum dipilih diisi sekaligus.
CREATE OR REPLACE FUNCTION public.mv_pelabuhan_ambil(p_shipments uuid[], p_vendor_name text DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE s public.shipments; d public.branches_partners; a public.shipment_allocations; sid uuid; n int := 0;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','MV']);
  IF coalesce(cardinality(p_shipments), 0) NOT BETWEEN 1 AND 300 THEN RAISE EXCEPTION 'Pilih minimal satu resi.'; END IF;
  FOREACH sid IN ARRAY p_shipments LOOP
    SELECT * INTO s FROM public.shipments WHERE id = sid FOR UPDATE;
    IF NOT FOUND OR NOT public._mv_scope(s.origin_id) THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan tanggung jawab cabang Anda.' USING ERRCODE = '42501'; END IF;
    SELECT * INTO d FROM public.branches_partners WHERE id = s.dest_id;
    IF NOT coalesce(d.tanpa_gerai, false) OR s.status <> 'IN_TRANSIT_SEA' THEN RAISE EXCEPTION 'Resi % tidak sedang di kapal.', s.resi_no; END IF;
    SELECT * INTO a FROM public.shipment_allocations WHERE shipment_id = sid AND mode = s.mode AND leg_no = 1;
    IF a.internal_fleet THEN RAISE EXCEPTION 'Resi % dialokasikan ke armada sendiri. Ubah vendornya di Alokasi.', s.resi_no; END IF;
    IF a.vendor_id IS NULL THEN
      IF length(btrim(coalesce(p_vendor_name, ''))) < 2 THEN RAISE EXCEPTION 'Isi nama vendor yang mengambil barang.'; END IF;
      PERFORM public.mv_alloc_save(sid, NULL, false, NULL, NULL, NULL, p_vendor_name);
    END IF;
    UPDATE public.shipment_allocations SET status = 'BERANGKAT', updated_at = now() WHERE shipment_id = sid AND mode = s.mode AND leg_no = 1 AND status IN ('DRAFT','VENDOR_DIPILIH','HPP_DIISI');
    UPDATE public.shipments SET status = 'ARRIVED_DEST_PORT' WHERE id = sid;
    PERFORM public.manifest_log(sid, 'ARRIVED_DEST_PORT', d.city, 'Diambil vendor di pelabuhan tujuan');
    n := n + 1;
  END LOOP;
  -- Manifest selesai bila tidak ada lagi resinya yang masih di kapal.
  UPDATE public.manifests m SET status = 'UNLOADED', arrived_at = coalesce(m.arrived_at, now()), unloaded_at = now()
   WHERE m.status = 'IN_TRANSIT' AND m.dest_id IN (SELECT id FROM public.branches_partners WHERE tanpa_gerai)
     AND EXISTS (SELECT 1 FROM public._resi_di(m.id) r(idr) WHERE r.idr = ANY(p_shipments))
     AND NOT EXISTS (SELECT 1 FROM public.shipments x WHERE x.id IN (SELECT _rd.idr FROM public._resi_di(m.id) _rd(idr)) AND x.status = 'IN_TRANSIT_SEA');
  PERFORM public.log_audit('mv_pelabuhan_ambil', 'shipments', p_shipments[1], NULL, jsonb_build_object('resi', n, 'vendor', p_vendor_name));
  RETURN jsonb_build_object('resi', n);
END $$;

-- Kabar perjalanan dari vendor; lokasinya tampil di lacak pelanggan.
CREATE OR REPLACE FUNCTION public.mv_pelabuhan_kabar(p_shipment uuid, p_lokasi text, p_catatan text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE s public.shipments; lok text := btrim(coalesce(p_lokasi, ''));
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','MV']);
  SELECT * INTO s FROM public.shipments WHERE id = p_shipment FOR UPDATE;
  IF NOT FOUND OR NOT public._mv_scope(s.origin_id) THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan tanggung jawab cabang Anda.' USING ERRCODE = '42501'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.branches_partners WHERE id = s.dest_id AND tanpa_gerai) OR s.status NOT IN ('ARRIVED_DEST_PORT','OUT_FOR_DELIVERY') THEN
    RAISE EXCEPTION 'Kabar perjalanan diisi setelah vendor mengambil barang dan sebelum diterima.'; END IF;
  IF length(lok) NOT BETWEEN 3 AND 80 OR length(coalesce(p_catatan, '')) > 300 THEN RAISE EXCEPTION 'Isi lokasi atau kabar 3 sampai 80 huruf.'; END IF;
  UPDATE public.shipments SET status = 'OUT_FOR_DELIVERY' WHERE id = s.id;
  PERFORM public.manifest_log(s.id, 'OUT_FOR_DELIVERY', lok, nullif(btrim(p_catatan), ''));
  PERFORM public.log_audit('mv_pelabuhan_kabar', 'shipments', s.id, NULL, jsonb_build_object('lokasi', lok));
END $$;

REVOKE ALL ON FUNCTION public.driver_muat_kapal(uuid), public.mv_pelabuhan_list(), public.mv_pelabuhan_ambil(uuid[], text), public.mv_pelabuhan_kabar(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.driver_muat_kapal(uuid), public.mv_pelabuhan_list(), public.mv_pelabuhan_ambil(uuid[], text), public.mv_pelabuhan_kabar(uuid, text, text) TO authenticated;

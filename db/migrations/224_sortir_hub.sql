-- 224: sortir di hub transit. Barang yang sudah dibongkar di hub (mis. Makassar) dipilih per resi: diantar armada Kamil
-- (driver yang menutup lewat foto dan tanda tangan) atau diserahkan ke divisi MV (MV yang menutup). Barang yang belum
-- berangkat diberi umur hari sejak tiba: peringatan kuning mulai hari ke-3, merah mulai hari ke-5.
-- Juga: pilihan Kasir "FCL, langsung ke tujuan" supaya resi tidak dibelokkan ke hub.
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS sortir_at timestamptz;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS sortir_by uuid;
ALTER TABLE public.shipments DROP CONSTRAINT IF EXISTS shipments_terusan_mode_check;
ALTER TABLE public.shipments ADD CONSTRAINT shipments_terusan_mode_check CHECK (terusan_mode = ANY (ARRAY['ARMADA','MITRA','MV']));

-- Waktu tiba di hub: catatan tiba terakhir, tanpa catatan yang dibuat oleh sortir sendiri.
CREATE OR REPLACE FUNCTION public._tiba_hub(p_id uuid, p_cadangan timestamptz) RETURNS timestamptz
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce((SELECT max(l.server_ts) FROM public.tracking_logs l WHERE l.shipment_id = p_id AND l.status = 'AT_DEST_HUB'
                   AND coalesce(l.note, '') NOT LIKE 'Disortir%' AND coalesce(l.note, '') NOT LIKE 'Sortir dibatalkan%'), p_cadangan) $$;
REVOKE ALL ON FUNCTION public._tiba_hub(uuid, timestamptz) FROM PUBLIC, anon, authenticated;

-- Antrean sortir di hub milik petugas.
CREATE OR REPLACE FUNCTION public.sortir_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE br uuid := public.my_branch(); b public.branches_partners;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','MITRA_POS','SUPER_ADMIN']);
  SELECT * INTO b FROM public.branches_partners WHERE id = br;
  IF NOT FOUND OR b.type <> 'HUB' THEN RETURN jsonb_build_object('hub', false, 'kota', b.city, 'resi', '[]'::jsonb, 'driver', '[]'::jsonb, 'terkirim', '[]'::jsonb); END IF;
  RETURN jsonb_build_object('hub', true, 'kota', b.city,
    'driver', coalesce((SELECT jsonb_agg(jsonb_build_object('id', u.id, 'nama', u.full_name) ORDER BY u.full_name)
       FROM public.employee_profiles e JOIN public.users u ON u.id = e.user_id WHERE e.role = 'DRIVER' AND u.status = 'ACTIVE' AND e.branch_id = br), '[]'::jsonb),
    'resi', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.tiba) FROM (
       SELECT s.id, s.resi_no AS "resiNo", s.receiver_name AS penerima, coalesce(s.dest_province, '-') AS provinsi,
              coalesce(f.city, s.dest_regency, '-') AS tujuan, s.dest_district AS kecamatan,
              (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id) AS koli,
              public._tiba_hub(s.id, s.updated_at) AS tiba,
              floor(extract(epoch FROM (now() - public._tiba_hub(s.id, s.updated_at))) / 86400)::int AS hari,
              (s.placement_status IN ('PENDING_PENEMPATAN','DITEMPATKAN') AND s.qc_status IS NULL) AS "perluQc"
       FROM public.shipments s LEFT JOIN public.branches_partners f ON f.id = s.final_dest_id
       WHERE s.dest_id = br AND s.status = 'AT_DEST_HUB' AND s.closed_at IS NULL AND s.sortir_at IS NULL LIMIT 500) x), '[]'::jsonb),
    'terkirim', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.pada DESC) FROM (
       SELECT s.id, s.resi_no AS "resiNo", s.terusan_mode AS jalur, s.sortir_at AS pada,
              (SELECT u.full_name FROM public.users u WHERE u.id = s.current_holder_user_id) AS driver,
              (s.terusan_mode = 'ARMADA' AND s.status = 'OUT_FOR_DELIVERY'
                OR s.terusan_mode = 'MV' AND s.status = 'AT_DEST_HUB' AND NOT EXISTS (SELECT 1 FROM public.shipment_allocations a WHERE a.shipment_id = s.id AND a.created_at >= s.sortir_at)) AS "bisaBatal"
       FROM public.shipments s WHERE s.dest_id = br AND s.sortir_at IS NOT NULL AND s.status NOT IN ('DELIVERED','CANCELLED') AND s.closed_at IS NULL LIMIT 200) x), '[]'::jsonb));
END $$;

-- Jumlah barang yang masih menunggu di hub 3 hari atau lebih (termasuk yang sudah diserahkan ke MV tetapi belum berangkat).
CREATE OR REPLACE FUNCTION public.sortir_tertahan() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE br uuid := public.my_branch(); j jsonb;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','MITRA_POS','SUPER_ADMIN','MV','MV_MASTER']);
  SELECT jsonb_build_object('kuning', count(*) FILTER (WHERE h >= 3 AND h < 5), 'merah', count(*) FILTER (WHERE h >= 5)) INTO j FROM (
    SELECT floor(extract(epoch FROM (now() - public._tiba_hub(s.id, s.updated_at))) / 86400)::int AS h
    FROM public.shipments s JOIN public.branches_partners b ON b.id = s.dest_id AND b.type = 'HUB'
    WHERE s.dest_id = br AND s.status = 'AT_DEST_HUB' AND s.closed_at IS NULL
      AND NOT EXISTS (SELECT 1 FROM public.shipment_allocations a WHERE a.shipment_id = s.id AND s.sortir_at IS NOT NULL AND a.created_at >= s.sortir_at AND a.status IN ('BERANGKAT','TIBA','SELESAI'))) x;
  RETURN j;
END $$;

CREATE OR REPLACE FUNCTION public.sortir_kirim(p_ids uuid[], p_jalur text, p_driver uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; br uuid := public.my_branch(); s public.shipments; i uuid; n int := 0; kota text; drv text;
BEGIN
  r := public.require_role(ARRAY['HUB_MANAGER','MITRA_POS','SUPER_ADMIN']);
  IF p_jalur NOT IN ('ARMADA','MV') THEN RAISE EXCEPTION 'Pilih armada Kamil atau divisi MV.'; END IF;
  IF coalesce(array_length(p_ids, 1), 0) = 0 THEN RAISE EXCEPTION 'Centang minimal satu resi.'; END IF;
  IF array_length(p_ids, 1) > 100 THEN RAISE EXCEPTION 'Paling banyak 100 resi sekali kirim.'; END IF;
  SELECT name INTO kota FROM public.branches_partners WHERE id = br AND type = 'HUB';
  IF NOT FOUND THEN RAISE EXCEPTION 'Sortir hanya untuk petugas di gudang hub.'; END IF;
  IF p_jalur = 'ARMADA' THEN
    SELECT u.full_name INTO drv FROM public.employee_profiles e JOIN public.users u ON u.id = e.user_id
     WHERE e.user_id = p_driver AND e.role = 'DRIVER' AND u.status = 'ACTIVE' AND e.branch_id = br;
    IF NOT FOUND THEN RAISE EXCEPTION 'Pilih driver yang aktif di gudang ini.'; END IF;
  END IF;
  FOREACH i IN ARRAY p_ids LOOP
    SELECT * INTO s FROM public.shipments WHERE id = i FOR UPDATE;
    IF NOT FOUND OR s.dest_id IS DISTINCT FROM br THEN RAISE EXCEPTION 'Ada resi yang tidak ada di gudang ini.'; END IF;
    IF s.status <> 'AT_DEST_HUB' OR s.closed_at IS NOT NULL OR s.sortir_at IS NOT NULL THEN RAISE EXCEPTION 'Resi % sudah disortir atau tidak sedang menunggu di gudang.', s.resi_no; END IF;
    IF s.placement_status IN ('PENDING_PENEMPATAN','DITEMPATKAN') AND s.qc_status IS NULL THEN RAISE EXCEPTION 'Resi % belum diperiksa (QC). Selesaikan di Penempatan dan QC dulu.', s.resi_no; END IF;
    IF EXISTS (SELECT 1 FROM public.shipment_issues x WHERE x.shipment_id = i AND x.status = 'OPEN') THEN RAISE EXCEPTION 'Resi % masih punya kendala yang belum selesai.', s.resi_no; END IF;
    IF EXISTS (SELECT 1 FROM public.handover_events h WHERE h.shipment_id = i AND h.state = 'PENDING_ACK') THEN RAISE EXCEPTION 'Resi % masih menunggu konfirmasi serah terima.', s.resi_no; END IF;
    PERFORM public._gate_bayar(i);
    IF p_jalur = 'ARMADA' THEN
      UPDATE public.shipments SET status = 'OUT_FOR_DELIVERY', current_holder_user_id = p_driver, terusan_mode = 'ARMADA', sortir_at = now(), sortir_by = auth.uid(), updated_at = now() WHERE id = i;
      PERFORM public.manifest_log(i, 'OUT_FOR_DELIVERY', kota, 'Disortir: diantar armada Kamil Logistik (' || drv || ')');
    ELSE
      UPDATE public.shipments SET terusan_mode = 'MV', sortir_at = now(), sortir_by = auth.uid(), updated_at = now() WHERE id = i;
      PERFORM public.manifest_log(i, 'AT_DEST_HUB', kota, 'Disortir: diteruskan lewat mitra (divisi MV)');
    END IF;
    PERFORM public.log_audit('sortir_kirim', 'shipments', i, NULL, jsonb_build_object('jalur', p_jalur, 'driver', drv));
    n := n + 1;
  END LOOP;
  RETURN jsonb_build_object('jumlah', n, 'driver', drv);
END $$;

-- Salah pilih: kembalikan ke antrean selama barang belum diterima dan MV belum memilih vendor.
CREATE OR REPLACE FUNCTION public.sortir_batal(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; br uuid := public.my_branch(); kota text;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','MITRA_POS','SUPER_ADMIN']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR s.dest_id IS DISTINCT FROM br OR s.sortir_at IS NULL THEN RAISE EXCEPTION 'Resi ini tidak ada di hasil sortir gudang Anda.'; END IF;
  SELECT name INTO kota FROM public.branches_partners WHERE id = br;
  IF s.terusan_mode = 'ARMADA' AND s.status = 'OUT_FOR_DELIVERY' THEN
    UPDATE public.shipments SET status = 'AT_DEST_HUB', current_holder_user_id = auth.uid() WHERE id = p_id;
  ELSIF NOT (s.terusan_mode = 'MV' AND s.status = 'AT_DEST_HUB' AND NOT EXISTS (SELECT 1 FROM public.shipment_allocations a WHERE a.shipment_id = p_id AND a.created_at >= s.sortir_at)) THEN
    RAISE EXCEPTION 'Sudah tidak bisa dibatalkan: barang sudah diterima atau vendor sudah dipilih.';
  END IF;
  UPDATE public.shipments SET terusan_mode = NULL, sortir_at = NULL, sortir_by = NULL, updated_at = now() WHERE id = p_id;
  PERFORM public.manifest_log(p_id, 'AT_DEST_HUB', kota, 'Sortir dibatalkan, barang kembali menunggu di gudang');
  PERFORM public.log_audit('sortir_batal', 'shipments', p_id, NULL, NULL);
  RETURN jsonb_build_object('ok', true);
END $$;

-- Antrean MV: kiriman yang diserahkan dari sortir hub.
CREATE OR REPLACE FUNCTION public.sortir_mv_antrean() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','MV','MV_MASTER']);
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.tiba) FROM (
    SELECT s.id, s.resi_no AS "resiNo", s.mode, s.receiver_name AS penerima, s.receiver_phone AS "hpPenerima", s.receiver_address AS alamat,
           coalesce(f.city, s.dest_regency, '-') AS tujuan, d.name AS hub,
           (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id) AS koli,
           public._tiba_hub(s.id, s.updated_at) AS tiba,
           floor(extract(epoch FROM (now() - public._tiba_hub(s.id, s.updated_at))) / 86400)::int AS hari,
           a.id AS "allocId", a.status AS "allocStatus", a.hpp, v.name AS vendor
    FROM public.shipments s
    JOIN public.branches_partners d ON d.id = s.dest_id
    LEFT JOIN public.branches_partners f ON f.id = s.final_dest_id
    LEFT JOIN LATERAL (SELECT * FROM public.shipment_allocations al WHERE al.shipment_id = s.id AND al.created_at >= s.sortir_at ORDER BY al.leg_no DESC LIMIT 1) a ON true
    LEFT JOIN public.vendors v ON v.id = a.vendor_id
    WHERE s.terusan_mode = 'MV' AND s.sortir_at IS NOT NULL AND s.status NOT IN ('DELIVERED','CANCELLED') AND s.closed_at IS NULL AND public._mv_scope(s.dest_id)
    LIMIT 300) x), '[]'::jsonb);
END $$;

-- Kasir: muatan satu kontainer penuh (FCL) berangkat langsung ke tujuan, tidak dibelokkan ke hub.
CREATE OR REPLACE FUNCTION public.resi_set_fcl(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; s public.shipments;
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','SUPER_ADMIN']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
  IF r = 'MITRA_POS' AND s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Resi ini bukan dari cabang Anda.' USING ERRCODE = '42501'; END IF;
  IF s.manifest_id IS NOT NULL OR s.status NOT IN ('CREATED','AT_ORIGIN_HUB','SORTED_INVOICED') THEN RAISE EXCEPTION 'Pilihan FCL hanya bisa diisi sebelum barang dimuat.'; END IF;
  UPDATE public.shipments SET extra = coalesce(extra, '{}'::jsonb) || '{"fclLangsung": true}'::jsonb,
    dest_id = coalesce(final_dest_id, dest_id), final_dest_id = NULL, updated_at = now() WHERE id = p_id;
  PERFORM public.log_audit('resi_set_fcl', 'shipments', p_id, NULL, NULL);
  RETURN jsonb_build_object('ok', true);
END $$;

DO $do$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['sortir_list()','sortir_tertahan()','sortir_kirim(uuid[],text,uuid)','sortir_batal(uuid)','sortir_mv_antrean()','resi_set_fcl(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $do$;

CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;
-- Driver melihat tugas antar hasil sortir walau ruas sebelumnya (mis. kapal) dibawa vendor.
SELECT pg_temp._ganti('driver_tugas',
  $a$s.status = 'OUT_FOR_DELIVERY' AND s.current_holder_user_id = me AND NOT EXISTS (SELECT 1 FROM public.shipment_allocations al WHERE al.shipment_id = s.id AND al.vendor_id IS NOT NULL AND NOT al.internal_fleet)$a$,
  $b$s.status = 'OUT_FOR_DELIVERY' AND s.current_holder_user_id = me AND (s.terusan_mode = 'ARMADA' OR NOT EXISTS (SELECT 1 FROM public.shipment_allocations al WHERE al.shipment_id = s.id AND al.vendor_id IS NOT NULL AND NOT al.internal_fleet))$b$);
-- Ruas antar dari hub: boleh ditambah walau resi satu leg, dan vendor boleh berbeda moda (mis. truk untuk kiriman laut).
SELECT pg_temp._ganti('mv_alloc_add_leg', $a$IF s.final_dest_id IS NULL AND NOT EXISTS$a$, $b$IF s.sortir_at IS NULL AND s.final_dest_id IS NULL AND NOT EXISTS$b$);
SELECT pg_temp._ganti('mv_alloc_add_leg', $a$IF v.kind <> 'MULTI' AND v.kind <> s.mode THEN$a$, $b$IF s.sortir_at IS NULL AND v.kind <> 'MULTI' AND v.kind <> s.mode THEN$b$);
-- Resi FCL langsung tidak boleh dibelokkan lewat hub.
SELECT pg_temp._ganti('manifest_add', $a$d.transit_hub_id = m.dest_id) THEN$a$, $b$d.transit_hub_id = m.dest_id) AND coalesce(s.extra->>'fclLangsung','') <> 'true' THEN$b$);
SELECT pg_temp._ganti('manifest_candidates', $a$dd.transit_hub_id = m.dest_id))$a$, $b$dd.transit_hub_id = m.dest_id AND coalesce(s.extra->>'fclLangsung','') <> 'true'))$b$);

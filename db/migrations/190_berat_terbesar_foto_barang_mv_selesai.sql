-- 190 (arahan pemilik, 21 Des 2026):
--  1. Berat tagih SELALU berat terbesar (aktual atau volume), dibulatkan ke atas, minimal berat minimum zona (50 kg dekat).
--     Pilihan "aktual saja" dan "volume saja" dihapus. Berlaku untuk tagihan Kasir dan invoice Finance.
--  2. Foto barang (opsional) saat timbang/ukur di gudang, dilihat semua petugas yang berhak melihat resi.
--  3. Kiriman lewat mitra vendor: MV menyelesaikan resi (Diterima) dengan foto penerima, tanpa tanda tangan.
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS text LANGUAGE plpgsql AS $$
BEGIN
  IF position(a in n) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan: %', left(a, 80); END IF;
  RETURN replace(n, a, b);
END $$;

-- ===== 1. Berat terbesar =====
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.resi_set_tagihan'::regproc);
  n := pg_temp._ganti(d, 'qty := greatest(CASE p_dasar WHEN ''AKTUAL'' THEN akt WHEN ''VOLUME'' THEN vol_kg ELSE greatest(akt, vol_kg) END, mn);',
                         'qty := greatest(akt, vol_kg, mn);');
  n := pg_temp._ganti(n, '''dasar'', coalesce(p_dasar, ''TERBESAR''),', '''dasar'', ''TERBESAR'', ''minKg'', mn,');
  EXECUTE n;

  d := pg_get_functiondef('public.invoice_issue'::regproc);
  n := pg_temp._ganti(d, 'IF p_basis = ''KG'' AND p_qty < public.berat_minimum_resi(s) THEN p_qty := public.berat_minimum_resi(s); END IF;',
    'IF p_basis = ''KG'' THEN
    SELECT coalesce(sum(weight_kg), 0), coalesce(sum(l_cm * w_cm * h_cm), 0) INTO akt, vol_cm3 FROM public.shipment_items WHERE shipment_id = p_shipment;
    IF akt > 0 OR vol_cm3 > 0 THEN
      p_qty := ceil(greatest(akt, vol_cm3 / CASE s.mode WHEN ''UDARA'' THEN 6000 ELSE 4000 END, public.berat_minimum_resi(s)));
    ELSIF p_qty < public.berat_minimum_resi(s) THEN p_qty := public.berat_minimum_resi(s); END IF;
  END IF;');
  EXECUTE n;
END $$;

-- ===== 2. Foto barang saat timbang =====
CREATE TABLE IF NOT EXISTS public.shipment_item_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id uuid NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  item_id uuid REFERENCES public.shipment_items(id) ON DELETE SET NULL,
  foto text NOT NULL CHECK (foto LIKE 'data:image/jpeg;base64,%' AND length(foto) <= 800000),
  catatan text CHECK (catatan IS NULL OR length(catatan) <= 200),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS shipment_item_photos_ship_idx ON public.shipment_item_photos(shipment_id, created_at);
ALTER TABLE public.shipment_item_photos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.shipment_item_photos FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.foto_barang_simpan(p_shipment uuid, p_foto text, p_item uuid DEFAULT NULL, p_catatan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; fid uuid; n int;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','WAREHOUSE','MITRA_POS','DEPO','SUPER_ADMIN']);
  SELECT * INTO s FROM public.shipments WHERE id = p_shipment;
  IF NOT FOUND OR NOT public.can_see(p_shipment) THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan milik cabang Anda.'; END IF;
  IF s.status IN ('CANCELLED','DELIVERED') THEN RAISE EXCEPTION 'Resi ini sudah selesai atau dibatalkan.'; END IF;
  IF p_foto IS NULL OR p_foto NOT LIKE 'data:image/jpeg;base64,%' THEN RAISE EXCEPTION 'Foto barang tidak valid. Ambil ulang fotonya.'; END IF;
  IF length(p_foto) > 800000 THEN RAISE EXCEPTION 'Foto terlalu besar. Ambil ulang dengan jarak sedikit lebih jauh.'; END IF;
  IF p_item IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.shipment_items WHERE id = p_item AND shipment_id = p_shipment) THEN RAISE EXCEPTION 'Barang tidak ditemukan di resi ini.'; END IF;
  SELECT count(*) INTO n FROM public.shipment_item_photos WHERE shipment_id = p_shipment;
  IF n >= 12 THEN RAISE EXCEPTION 'Foto barang resi ini sudah 12. Hapus yang tidak perlu dulu.'; END IF;
  INSERT INTO public.shipment_item_photos(shipment_id, item_id, foto, catatan, created_by)
  VALUES (p_shipment, p_item, p_foto, nullif(left(btrim(coalesce(p_catatan, '')), 200), ''), auth.uid()) RETURNING id INTO fid;
  PERFORM public.log_audit('foto_barang_simpan', 'shipments', p_shipment, '{}'::jsonb, jsonb_build_object('resi', s.resi_no, 'foto', fid));
  RETURN jsonb_build_object('id', fid, 'jumlah', n + 1);
END $$;

CREATE OR REPLACE FUNCTION public.foto_barang_hapus(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE f public.shipment_item_photos;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','WAREHOUSE','MITRA_POS','DEPO','SUPER_ADMIN']);
  SELECT * INTO f FROM public.shipment_item_photos WHERE id = p_id;
  IF NOT FOUND OR NOT public.can_see(f.shipment_id) THEN RAISE EXCEPTION 'Foto tidak ditemukan.'; END IF;
  IF public.my_role() <> 'SUPER_ADMIN' AND f.created_by IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Hanya pengunggah foto yang bisa menghapusnya.' USING ERRCODE = '42501'; END IF;
  DELETE FROM public.shipment_item_photos WHERE id = p_id;
  PERFORM public.log_audit('foto_barang_hapus', 'shipments', f.shipment_id, jsonb_build_object('foto', p_id), '{}'::jsonb);
  RETURN jsonb_build_object('ok', true);
END $$;

-- Daftar foto (tanpa isi gambar) untuk kartu resi; semua peran yang bisa melihat resi.
CREATE OR REPLACE FUNCTION public.foto_barang_list(p_shipment uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.can_see(p_shipment) THEN RETURN '[]'::jsonb; END IF;
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', f.id, 'koli', it.barcode, 'catatan', f.catatan, 'at', f.created_at, 'oleh', u.full_name, 'milikSaya', f.created_by = auth.uid()) ORDER BY f.created_at)
    FROM public.shipment_item_photos f LEFT JOIN public.shipment_items it ON it.id = f.item_id LEFT JOIN public.users u ON u.id = f.created_by
    WHERE f.shipment_id = p_shipment), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.foto_barang_ambil(p_id uuid) RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE f public.shipment_item_photos;
BEGIN
  SELECT * INTO f FROM public.shipment_item_photos WHERE id = p_id;
  IF NOT FOUND OR auth.uid() IS NULL OR NOT public.can_see(f.shipment_id) THEN RETURN NULL; END IF;
  RETURN f.foto;
END $$;

REVOKE ALL ON FUNCTION public.foto_barang_simpan(uuid, text, uuid, text), public.foto_barang_hapus(uuid), public.foto_barang_list(uuid), public.foto_barang_ambil(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.foto_barang_simpan(uuid, text, uuid, text), public.foto_barang_hapus(uuid), public.foto_barang_list(uuid), public.foto_barang_ambil(uuid) TO authenticated;

-- ===== 3. MV menyelesaikan kiriman vendor dengan foto penerima =====
CREATE OR REPLACE FUNCTION public.mv_selesai_terima(p_alloc uuid, p_receiver text, p_photo text, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE a public.shipment_allocations; s public.shipments; rec text := btrim(coalesce(p_receiver, '')); nt text := nullif(left(btrim(coalesce(p_note, '')), 300), '');
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','MV','MV_MASTER']);
  SELECT * INTO a FROM public.shipment_allocations WHERE id = p_alloc FOR UPDATE;
  IF NOT FOUND OR NOT public._mv_scope(a.branch_id) THEN RAISE EXCEPTION 'Alokasi tidak ditemukan atau bukan tanggung jawab cabang Anda.' USING ERRCODE = '42501'; END IF;
  IF a.internal_fleet THEN RAISE EXCEPTION 'Kiriman ini memakai armada Kamil. Driver yang mencatat penerimaan barang.'; END IF;
  IF a.status NOT IN ('BERANGKAT','TIBA') THEN RAISE EXCEPTION 'Tandai vendor berangkat dulu sebelum menyelesaikan kiriman.'; END IF;
  IF EXISTS (SELECT 1 FROM public.shipment_allocations x WHERE x.shipment_id = a.shipment_id AND x.leg_no > a.leg_no) THEN
    RAISE EXCEPTION 'Masih ada leg berikutnya. Selesaikan dari leg terakhir.'; END IF;
  SELECT * INTO s FROM public.shipments WHERE id = a.shipment_id FOR UPDATE;
  IF s.status IN ('DELIVERED','CANCELLED') THEN RAISE EXCEPTION 'Resi ini sudah selesai atau dibatalkan.'; END IF;
  IF length(rec) < 2 OR length(rec) > 80 THEN RAISE EXCEPTION 'Isi nama penerima barang (2 sampai 80 huruf).'; END IF;
  IF p_photo IS NULL OR p_photo NOT LIKE 'data:image/jpeg;base64,%' THEN RAISE EXCEPTION 'Foto penerima barang wajib ada.'; END IF;
  IF length(p_photo) > 600000 THEN RAISE EXCEPTION 'Foto terlalu besar. Ambil ulang fotonya.'; END IF;
  INSERT INTO public.proof_of_deliveries(shipment_id, receiver_name, photo_url, signature_url, signed_at, source, condition, condition_note)
  VALUES (s.id, rec, p_photo, 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', now(), 'MV',
          CASE WHEN nt IS NULL THEN 'BAIK' ELSE 'ADA_CATATAN' END, nt);
  UPDATE public.shipments SET status = 'DELIVERED' WHERE id = s.id;
  UPDATE public.shipment_allocations SET status = 'SELESAI', updated_at = now() WHERE id = a.id;
  INSERT INTO public.tracking_logs(shipment_id, status, note, location, user_id)
  VALUES (s.id, 'DELIVERED', 'Diterima oleh ' || rec || ' (diantar mitra vendor, dikonfirmasi MV)', coalesce(s.dest_regency, 'Alamat penerima'), auth.uid());
  PERFORM public.log_audit('mv_selesai_terima', 'shipments', s.id, jsonb_build_object('status', s.status), jsonb_build_object('status', 'DELIVERED', 'receiver', rec, 'alloc', a.id));
  RETURN jsonb_build_object('status', 'DELIVERED', 'resi', s.resi_no);
END $$;
REVOKE ALL ON FUNCTION public.mv_selesai_terima(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mv_selesai_terima(uuid, text, text, text) TO authenticated;

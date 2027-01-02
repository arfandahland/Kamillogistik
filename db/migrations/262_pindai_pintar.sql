-- 262: Pindai Pintar (tahap 1). Satu pindai memberi SATU saran langkah sesuai peran, gudang, dan status,
-- serta mencatat siapa memindai, di gudang mana, dan posisi HP. Tidak mengubah status apa pun:
-- tombol saran hanya membuka layar tempat aksi yang sudah dijaga aturannya. Hak lihat resi tidak diperluas.
CREATE TABLE IF NOT EXISTS public.pindai_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  at timestamptz NOT NULL DEFAULT now(),
  user_id uuid NOT NULL,
  role text NOT NULL,
  branch_id uuid,
  shipment_id uuid REFERENCES public.shipments(id) ON DELETE CASCADE,
  kode text NOT NULL,
  dikenali boolean NOT NULL,
  lat double precision, lng double precision, akurasi int, jarak_m int,
  saran text
);
ALTER TABLE public.pindai_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.pindai_log FROM PUBLIC, anon, authenticated;
CREATE INDEX IF NOT EXISTS pindai_log_resi ON public.pindai_log (shipment_id, at DESC);
CREATE INDEX IF NOT EXISTS pindai_log_orang ON public.pindai_log (user_id, at DESC);

CREATE OR REPLACE FUNCTION public.pindai_pintar(p_code text, p_lat double precision DEFAULT NULL, p_lng double precision DEFAULT NULL, p_akurasi int DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  r text; me uuid := auth.uid(); br uuid := public.my_branch(); b public.branches_partners;
  c text := upper(regexp_replace(trim(coalesce(p_code, '')), '[\s_./\\]+', '-', 'g'));
  s public.shipments; m public.manifests; item uuid; item_no text; jarak int; kenal boolean := false;
  t_label text; t_href text; ket text; awas text[] := '{}'; di_asal boolean; di_tuju boolean; gudang boolean;
  lat double precision := p_lat; lng double precision := p_lng;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','HUB_MANAGER','WAREHOUSE','CONTAINER_DRIVER','MITRA_POS','DEPO','DRIVER']);
  IF length(c) < 8 OR length(c) > 60 THEN RAISE EXCEPTION 'Kode tidak dikenali. Periksa lagi atau pindai ulang.'; END IF;
  IF lat IS NULL OR lng IS NULL OR abs(lat) > 90 OR abs(lng) > 180 THEN lat := NULL; lng := NULL; END IF;
  SELECT * INTO b FROM public.branches_partners WHERE id = br;
  IF lat IS NOT NULL AND b.lat IS NOT NULL AND b.lng IS NOT NULL THEN jarak := public._jarak_m(lat, lng, b.lat, b.lng); END IF;

  SELECT * INTO s FROM public.shipments WHERE resi_no = c;
  IF s.id IS NULL THEN
    SELECT i.id, i.barcode INTO item, item_no FROM public.shipment_items i WHERE i.barcode = c;
    IF item IS NOT NULL THEN SELECT x.* INTO s FROM public.shipments x JOIN public.shipment_items i ON i.shipment_id = x.id WHERE i.id = item; END IF;
  END IF;
  kenal := s.id IS NOT NULL AND public.can_see(s.id);

  -- Pindai ganda dalam satu menit tidak dicatat dua kali.
  IF NOT EXISTS (SELECT 1 FROM public.pindai_log l WHERE l.user_id = me AND l.kode = c AND l.at > now() - interval '1 minute') THEN
    INSERT INTO public.pindai_log (user_id, role, branch_id, shipment_id, kode, dikenali, lat, lng, akurasi, jarak_m)
    VALUES (me, r, br, s.id, c, kenal, lat, lng, CASE WHEN lat IS NULL THEN NULL ELSE least(greatest(coalesce(p_akurasi, 0), 0), 100000) END, jarak);
  END IF;
  IF NOT kenal THEN
    RETURN jsonb_build_object('ok', false, 'pesan', 'Kode tidak dikenali atau bukan tugas gudang Anda. Bila barangnya ada di tangan Anda, pisahkan dan hubungi kepala gudang.');
  END IF;

  -- Manifest yang sedang membawa barang ini (koli dulu, karena resi bisa terbagi ke beberapa manifest).
  SELECT x.* INTO m FROM public.manifests x
   WHERE x.status <> 'UNLOADED' AND (
     (item IS NOT NULL AND EXISTS (SELECT 1 FROM public.manifest_items mi WHERE mi.manifest_id = x.id AND mi.shipment_item_id = item))
     OR (item IS NULL AND (x.id = s.manifest_id OR EXISTS (SELECT 1 FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = x.id AND i.shipment_id = s.id))))
   ORDER BY x.created_at DESC LIMIT 1;

  di_asal := br IS NOT NULL AND coalesce(s.leg_from_id, s.origin_id) = br;
  di_tuju := br IS NOT NULL AND s.dest_id = br;
  gudang := r IN ('HUB_MANAGER','WAREHOUSE','MITRA_POS','DEPO');

  IF s.status = 'CANCELLED' THEN
    ket := 'Resi ini sudah dibatalkan.'; awas := awas || 'Jangan dikirim. Pisahkan barangnya.'::text;
  ELSIF s.status = 'DELIVERED' THEN
    ket := 'Barang sudah diterima penerima.';
  ELSIF m.id IS NOT NULL THEN
    t_href := '/app/manifest/' || m.id;
    IF m.status = 'OPEN' THEN
      IF r = 'MITRA_POS' AND m.origin_id = br THEN t_label := 'Buka manifest untuk disegel'; ket := 'Barang sudah ada di manifest ' || m.code || ', belum disegel.';
      ELSE ket := 'Menunggu Kasir menyegel manifest ' || m.code || '.'; END IF;
    ELSIF m.status = 'SEALED' THEN
      ket := 'Manifest ' || m.code || ' sudah disegel, belum berangkat.';
      t_label := CASE WHEN r = 'DEPO' THEN 'Sortir dan berangkatkan' WHEN r = 'HUB_MANAGER' AND m.origin_id = br THEN 'Serahkan manifest' ELSE 'Buka manifest' END;
    ELSIF m.status = 'IN_TRANSIT' THEN
      ket := 'Barang dalam perjalanan dengan manifest ' || m.code || '.';
      IF m.dest_id = br AND gudang OR r IN ('DRIVER','CONTAINER_DRIVER') AND m.holder_user_id = me THEN t_label := 'Tandai sudah tiba';
      ELSE
        t_label := 'Lihat manifest';
        IF m.origin_id = br THEN awas := awas || 'Sistem mencatat barang ini sudah berangkat, tetapi dipindai di gudang asal. Periksa apakah tertinggal.'::text; END IF;
      END IF;
    ELSE -- ARRIVED
      IF m.dest_id = br AND gudang THEN t_label := 'Bongkar: turunkan barang ini'; ket := 'Manifest ' || m.code || ' sudah tiba, menunggu dibongkar.';
      ELSE t_label := 'Lihat manifest'; ket := 'Manifest ' || m.code || ' sudah tiba di kota tujuan.'; END IF;
    END IF;
  ELSIF r = 'HUB_MANAGER' AND public._perlu_proses_asal(s) THEN
    t_label := 'Terima, ukur, QC, dan tempatkan'; t_href := '/app/terima/' || s.id; ket := 'Barang baru masuk gudang Anda.';
  ELSIF r = 'HUB_MANAGER' AND di_tuju AND b.type = 'HUB' AND s.status = 'AT_DEST_HUB' AND s.sortir_at IS NULL AND s.closed_at IS NULL THEN
    t_label := 'Sortir ke tujuan akhir'; t_href := '/app/sortir'; ket := 'Sudah di hub. Pilih antar dengan armada Kamil atau divisi MV.';
  ELSIF r = 'DRIVER' AND s.status = 'OUT_FOR_DELIVERY' AND s.current_holder_user_id = me THEN
    t_label := 'Serahkan ke penerima'; t_href := '/app/resi/' || s.id; ket := 'Barang ini tugas antar Anda.';
  ELSIF r = 'DRIVER' AND s.status = 'CREATED' AND s.pickup_type = 'PICKUP' THEN
    t_label := 'Periksa dan foto barang'; t_href := '/app/resi/' || s.id; ket := 'Barang ini tugas jemput.';
  ELSIF r = 'MITRA_POS' AND di_asal AND s.status = 'SORTED_INVOICED' THEN
    t_label := 'Masukkan ke manifest'; t_href := '/app/manifest'; ket := 'Sudah ditimbang, belum masuk manifest.';
  ELSE
    t_label := 'Buka resi'; t_href := '/app/resi/' || s.id;
  END IF;

  IF EXISTS (SELECT 1 FROM public.shipment_issues x WHERE x.shipment_id = s.id AND x.status = 'OPEN') THEN
    awas := awas || 'Resi ini punya kendala yang belum selesai.'::text; END IF;
  IF jarak IS NOT NULL AND jarak > 2000 + coalesce(p_akurasi, 0) THEN
    awas := awas || ('Lokasi HP sekitar ' || round(jarak / 1000.0)::text || ' km dari gudang ' || b.city || '. Pindaian tetap dicatat.'); END IF;

  UPDATE public.pindai_log SET saran = t_label WHERE id = (SELECT l.id FROM public.pindai_log l WHERE l.user_id = me AND l.kode = c ORDER BY l.at DESC LIMIT 1);
  RETURN jsonb_build_object('ok', true, 'id', s.id, 'resiNo', s.resi_no, 'status', s.status, 'item', item_no,
    'tombol', t_label, 'href', coalesce(t_href, '/app/resi/' || s.id), 'ket', ket, 'awas', to_jsonb(awas));
END $$;

-- Riwayat pindai satu resi, untuk penelusuran barang.
CREATE OR REPLACE FUNCTION public.pindai_riwayat(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','HUB_MANAGER','KEPALA_OPS']);
  IF NOT public.can_see(p_id) THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan tugas Anda.'; END IF;
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.at DESC) FROM (
    SELECT l.at, u.full_name AS nama, b.city AS kota, l.jarak_m AS "jarakM", l.lat, l.lng, l.saran
      FROM public.pindai_log l JOIN public.users u ON u.id = l.user_id LEFT JOIN public.branches_partners b ON b.id = l.branch_id
     WHERE l.shipment_id = p_id AND l.dikenali ORDER BY l.at DESC LIMIT 30) q), '[]'::jsonb);
END $$;

REVOKE ALL ON FUNCTION public.pindai_pintar(text, double precision, double precision, int), public.pindai_riwayat(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pindai_pintar(text, double precision, double precision, int), public.pindai_riwayat(uuid) TO authenticated;

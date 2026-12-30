-- 257 (permintaan pemilik, 30 Des 2026): koreksi jumlah koli yang salah input padahal barang sudah masuk manifest atau berlayar.
-- Dua orang: Kasir asal MENGAJUKAN (alasan + foto), Kepala Gudang tujuan (yang menghitung fisik) MENYETUJUI; Super Admin sebagai cadangan.
-- Tagihan yang sudah dibayar perlu persetujuan Finance juga. Tagihan TIDAK diubah otomatis; tagihan per unit ditolak.
-- Berat total resi dipertahankan (dibagi ulang ke koli yang tersisa). Koli yang dihapus tercatat di pengajuan dan audit.
CREATE TABLE public.koli_koreksi (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id uuid NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  dari int NOT NULL,
  ke int NOT NULL CHECK (ke BETWEEN 1 AND 1000),
  alasan text NOT NULL,
  foto text NOT NULL,
  status text NOT NULL DEFAULT 'MENUNGGU' CHECK (status IN ('MENUNGGU','MENUNGGU_FINANCE','DISETUJUI','DITOLAK')),
  diajukan_oleh uuid NOT NULL REFERENCES public.users(id),
  diajukan_at timestamptz NOT NULL DEFAULT now(),
  diperiksa_oleh uuid REFERENCES public.users(id),
  diperiksa_at timestamptz,
  diputus_oleh uuid REFERENCES public.users(id),
  diputus_at timestamptz,
  catatan text,
  barcode_dihapus text[] NOT NULL DEFAULT '{}'
);
CREATE INDEX koli_koreksi_shipment_idx ON public.koli_koreksi(shipment_id, diajukan_at DESC);
CREATE UNIQUE INDEX koli_koreksi_satu_menunggu ON public.koli_koreksi(shipment_id) WHERE status IN ('MENUNGGU','MENUNGGU_FINANCE');
ALTER TABLE public.koli_koreksi ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.koli_koreksi FROM PUBLIC, anon, authenticated;

-- Alasan resi tidak bisa dikoreksi lewat jalur ini (NULL = bisa).
CREATE FUNCTION public._koli_koreksi_halangan(s public.shipments) RETURNS text LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT CASE
    WHEN s.status IN ('CREATED','PICKED_UP','AT_ORIGIN_HUB') AND s.manifest_id IS NULL THEN 'Resi belum masuk manifest. Kasir bisa langsung memakai Tambah / kurangi koli.'
    WHEN s.status IN ('OUT_FOR_DELIVERY','DELIVERED') THEN 'Barang sudah diantar. Catat jumlah yang benar pada bukti terima.'
    WHEN s.status = 'CANCELLED' THEN 'Resi ini sudah dibatalkan.'
    WHEN s.status = 'EXCEPTION' THEN 'Resi ini tertahan karena kendala. Selesaikan kendalanya dulu.'
    WHEN coalesce(s.extra ? 'pecah', false) THEN 'Resi ini dibagi ke beberapa kontainer. Koreksi setelah semua bagiannya selesai dimuat.'
    WHEN s.extra->'tagihanKasir'->>'satuan' = 'UNIT'
      OR EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status <> 'VOID' AND v.calc_snapshot->>'basis' = 'UNIT')
      THEN 'Resi ini ditagih per unit, jadi jumlahnya mengubah harga. Minta Finance memperbaiki tagihannya.'
  END
$$;
REVOKE ALL ON FUNCTION public._koli_koreksi_halangan(public.shipments) FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.koli_koreksi_ajukan(p_id uuid, p_jumlah int, p_alasan text, p_foto text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; lama int; halangan text; why text := nullif(btrim(coalesce(p_alasan, '')), ''); kid uuid; isi text;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan dari cabang Anda.'; END IF;
  halangan := public._koli_koreksi_halangan(s);
  IF halangan IS NOT NULL THEN RAISE EXCEPTION '%', halangan; END IF;
  SELECT count(*) INTO lama FROM public.shipment_items WHERE shipment_id = p_id;
  IF p_jumlah IS NULL OR p_jumlah < 1 OR p_jumlah > 1000 THEN RAISE EXCEPTION 'Jumlah koli harus 1 sampai 1000.'; END IF;
  IF p_jumlah = lama THEN RAISE EXCEPTION 'Jumlah koli sudah % (tidak berubah).', lama; END IF;
  IF why IS NULL OR length(why) < 10 THEN RAISE EXCEPTION 'Jelaskan alasannya (minimal 10 huruf).'; END IF;
  IF length(why) > 300 THEN RAISE EXCEPTION 'Alasan terlalu panjang.'; END IF;
  IF coalesce(p_foto, '') !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$' OR length(p_foto) > 1500000 THEN
    RAISE EXCEPTION 'Sertakan foto bukti (surat jalan, daftar muat, atau tumpukan barang).'; END IF;
  IF EXISTS (SELECT 1 FROM public.koli_koreksi WHERE shipment_id = p_id AND status IN ('MENUNGGU','MENUNGGU_FINANCE')) THEN
    RAISE EXCEPTION 'Sudah ada pengajuan koreksi yang menunggu untuk resi ini.'; END IF;
  INSERT INTO public.koli_koreksi(shipment_id, dari, ke, alasan, foto, diajukan_oleh) VALUES (p_id, lama, p_jumlah, why, p_foto, auth.uid()) RETURNING id INTO kid;
  isi := s.resi_no || ' · ' || lama || ' → ' || p_jumlah || ' koli';
  PERFORM public._notif_peran(ARRAY['HUB_MANAGER'], s.dest_id, 'Koreksi koli menunggu persetujuan Anda', isi, '/app/resi/' || p_id);
  PERFORM public._notif_peran(ARRAY['SUPER_ADMIN'], NULL, 'Pengajuan koreksi koli', isi, '/app/resi/' || p_id);
  PERFORM public.log_audit('koli_koreksi_ajukan', 'shipments', p_id, NULL, jsonb_build_object('resi', s.resi_no, 'dari', lama, 'ke', p_jumlah, 'alasan', why));
  RETURN jsonb_build_object('ok', true, 'id', kid);
END $$;

-- Terapkan koreksi yang sudah disetujui (hanya dipanggil dari koli_koreksi_putuskan).
CREATE FUNCTION public._koli_koreksi_terapkan(p_kid uuid) RETURNS text[]
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE k public.koli_koreksi; s public.shipments; lama int; nomor int; i int; kg numeric; kg2 numeric; baru uuid;
        ids uuid[]; hapus text[] := '{}'; man public.manifests; dname text; total int; tiba int;
BEGIN
  SELECT * INTO k FROM public.koli_koreksi WHERE id = p_kid;
  SELECT * INTO s FROM public.shipments WHERE id = k.shipment_id FOR UPDATE;
  SELECT count(*), coalesce(max(nullif(regexp_replace(barcode, '^.*-', ''), '')::int), 0), coalesce(sum(weight_kg), 0)
    INTO lama, nomor, kg FROM public.shipment_items WHERE shipment_id = s.id;
  IF lama <> k.dari THEN RAISE EXCEPTION 'Jumlah koli resi sudah berubah sejak diajukan. Tolak pengajuan ini lalu ajukan ulang.'; END IF;

  IF k.ke > lama THEN
    FOR i IN 1 .. (k.ke - lama) LOOP
      nomor := nomor + 1;
      INSERT INTO public.shipment_items(shipment_id, barcode, weight_kg)
      VALUES (s.id, s.resi_no || '-' || lpad(nomor::text, greatest(2, length(nomor::text)), '0'), CASE WHEN kg > 0 THEN round(kg / lama, 3) END)
      RETURNING id INTO baru;
      IF s.manifest_id IS NOT NULL THEN
        -- Koli tambahan mengikuti tahap koli lain di manifest yang sama (dimuat, disortir, sudah tiba).
        INSERT INTO public.manifest_items(manifest_id, shipment_item_id, gudang_scanned_at, sort_scanned_at, unload_scanned_at)
        SELECT s.manifest_id, baru,
               CASE WHEN bool_and(mi.gudang_scanned_at IS NOT NULL) THEN now() END,
               CASE WHEN bool_and(mi.sort_scanned_at IS NOT NULL) THEN now() END,
               CASE WHEN bool_and(mi.unload_scanned_at IS NOT NULL) THEN now() END
          FROM public.manifest_items mi JOIN public.shipment_items x ON x.id = mi.shipment_item_id
         WHERE mi.manifest_id = s.manifest_id AND x.shipment_id = s.id AND x.id <> baru;
      END IF;
    END LOOP;
  ELSE
    -- Yang dihapus lebih dulu: koli yang belum pernah dipindai saat bongkar, lalu nomor terbesar.
    SELECT array_agg(id), array_agg(barcode ORDER BY barcode) INTO ids, hapus FROM (
      SELECT x.id, x.barcode FROM public.shipment_items x WHERE x.shipment_id = s.id
      ORDER BY EXISTS (SELECT 1 FROM public.manifest_items mi WHERE mi.shipment_item_id = x.id AND mi.unload_scanned_at IS NOT NULL),
               nullif(regexp_replace(x.barcode, '^.*-', ''), '')::int DESC
      LIMIT (lama - k.ke)) z;
    IF EXISTS (SELECT 1 FROM public.barang_asing WHERE shipment_item_id = ANY(ids)) THEN
      RAISE EXCEPTION 'Koli yang akan dihapus tercatat di laporan barang asing. Selesaikan laporan itu dulu.'; END IF;
    DELETE FROM public.manifest_items WHERE shipment_item_id = ANY(ids);
    DELETE FROM public.shipment_items WHERE id = ANY(ids);
  END IF;

  -- Berat total resi tidak berubah: barang fisiknya sama, hanya hitungan kolinya yang diperbaiki.
  SELECT coalesce(sum(weight_kg), 0) INTO kg2 FROM public.shipment_items WHERE shipment_id = s.id;
  IF kg > 0 AND kg2 > 0 AND kg2 <> kg THEN UPDATE public.shipment_items SET weight_kg = round(weight_kg * kg / kg2, 3) WHERE shipment_id = s.id; END IF;

  -- Bila manifest sudah dibongkar: selaraskan status resi dan kasus selisihnya.
  SELECT * INTO man FROM public.manifests WHERE id = s.manifest_id;
  IF FOUND AND man.status = 'UNLOADED' THEN
    SELECT name INTO dname FROM public.branches_partners WHERE id = man.dest_id;
    IF s.status = 'ARRIVED_DEST_PORT' AND NOT EXISTS (SELECT 1 FROM public.manifest_items mi JOIN public.shipment_items x ON x.id = mi.shipment_item_id
         WHERE mi.manifest_id = man.id AND x.shipment_id = s.id AND mi.unload_scanned_at IS NULL) THEN
      UPDATE public.shipments SET status = 'AT_DEST_HUB', current_holder_user_id = auth.uid(), tertinggal_at = NULL, tertinggal_note = NULL WHERE id = s.id;
      UPDATE public.peringatan_prioritas SET selesai_at = now() WHERE jenis = 'TERTINGGAL' AND shipment_id = s.id AND selesai_at IS NULL;
      PERFORM public.manifest_log(s.id, 'AT_DEST_HUB', dname, 'Jumlah koli dikoreksi, semua koli sudah tiba');
    END IF;
    SELECT count(*), count(unload_scanned_at) INTO total, tiba FROM public.manifest_items WHERE manifest_id = man.id;
    IF total = tiba THEN
      UPDATE public.discrepancy_cases SET status = 'RESOLVED', resolution_note = coalesce(resolution_note, '') || ' | Jumlah koli dikoreksi (' || s.resi_no || ')'
       WHERE manifest_id = man.id AND status = 'OPEN';
    ELSE
      UPDATE public.discrepancy_cases SET expected = total, found = tiba, resolution_note = coalesce(resolution_note, '') || ' | Jumlah koli dikoreksi (' || s.resi_no || ')'
       WHERE manifest_id = man.id AND status = 'OPEN';
    END IF;
  END IF;

  INSERT INTO public.shipment_revisions(shipment_id, kind, changes, reason, by_user)
  VALUES (s.id, 'UBAH', jsonb_build_object('koli', jsonb_build_object('dari', lama::text, 'ke', k.ke::text)), 'Koreksi setelah berangkat: ' || k.alasan, k.diajukan_oleh);
  PERFORM public.manifest_log(s.id, (SELECT status FROM public.shipments WHERE id = s.id), NULL, 'Jumlah koli dikoreksi: ' || lama || ' → ' || k.ke);
  RETURN coalesce(hapus, '{}');
END $$;
REVOKE ALL ON FUNCTION public._koli_koreksi_terapkan(uuid) FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.koli_koreksi_putuskan(p_kid uuid, p_setuju boolean, p_catatan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; k public.koli_koreksi; s public.shipments; halangan text; why text := nullif(btrim(coalesce(p_catatan, '')), '');
        dibayar boolean; hapus text[]; isi text; href text;
BEGIN
  r := public.require_role(ARRAY['HUB_MANAGER','FINANCE','SUPER_ADMIN']);
  SELECT * INTO k FROM public.koli_koreksi WHERE id = p_kid;
  IF NOT FOUND THEN RAISE EXCEPTION 'Pengajuan tidak ditemukan.'; END IF;
  SELECT * INTO s FROM public.shipments WHERE id = k.shipment_id FOR UPDATE;
  SELECT * INTO k FROM public.koli_koreksi WHERE id = p_kid FOR UPDATE;
  IF k.status NOT IN ('MENUNGGU','MENUNGGU_FINANCE') THEN RAISE EXCEPTION 'Pengajuan ini sudah diputuskan.'; END IF;
  IF r = 'HUB_MANAGER' AND (k.status <> 'MENUNGGU' OR s.dest_id IS DISTINCT FROM public.my_branch()) THEN
    RAISE EXCEPTION 'Hanya Kepala Gudang tujuan yang memeriksa fisik pengajuan ini.' USING ERRCODE = '42501'; END IF;
  IF r = 'FINANCE' AND k.status <> 'MENUNGGU_FINANCE' THEN RAISE EXCEPTION 'Pengajuan ini masih menunggu hitung fisik Kepala Gudang tujuan.'; END IF;
  IF k.diajukan_oleh = auth.uid() THEN RAISE EXCEPTION 'Pengaju tidak boleh menyetujui pengajuannya sendiri.' USING ERRCODE = '42501'; END IF;
  IF why IS NULL OR length(why) < 3 THEN RAISE EXCEPTION 'Isi catatan (hasil hitung fisik atau alasan menolak).'; END IF;
  IF length(why) > 300 THEN RAISE EXCEPTION 'Catatan terlalu panjang.'; END IF;
  isi := s.resi_no || ' · ' || k.dari || ' → ' || k.ke || ' koli';
  href := '/app/resi/' || s.id;

  IF NOT coalesce(p_setuju, false) THEN
    UPDATE public.koli_koreksi SET status = 'DITOLAK', diputus_oleh = auth.uid(), diputus_at = now(), catatan = concat_ws(' | ', catatan, why) WHERE id = p_kid;
    PERFORM public._notif_user(k.diajukan_oleh, 'Koreksi koli ditolak', isi || ' · ' || why, href);
    PERFORM public.log_audit('koli_koreksi_tolak', 'shipments', s.id, NULL, jsonb_build_object('resi', s.resi_no, 'catatan', why));
    RETURN jsonb_build_object('ok', true, 'status', 'DITOLAK');
  END IF;

  halangan := public._koli_koreksi_halangan(s);
  IF halangan IS NOT NULL THEN RAISE EXCEPTION '%', halangan; END IF;
  dibayar := EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status = 'PAID')
          OR EXISTS (SELECT 1 FROM public.shipment_payments p WHERE p.shipment_id = s.id);
  IF dibayar AND k.status = 'MENUNGGU' AND r <> 'SUPER_ADMIN' THEN
    UPDATE public.koli_koreksi SET status = 'MENUNGGU_FINANCE', diperiksa_oleh = auth.uid(), diperiksa_at = now(), catatan = why WHERE id = p_kid;
    PERFORM public._notif_peran(ARRAY['FINANCE'], NULL, 'Koreksi koli menunggu persetujuan Finance', isi, href);
    RETURN jsonb_build_object('ok', true, 'status', 'MENUNGGU_FINANCE');
  END IF;

  hapus := public._koli_koreksi_terapkan(p_kid);
  UPDATE public.koli_koreksi SET status = 'DISETUJUI', diputus_oleh = auth.uid(), diputus_at = now(), catatan = concat_ws(' | ', catatan, why), barcode_dihapus = hapus WHERE id = p_kid;
  PERFORM public._notif_user(k.diajukan_oleh, 'Koreksi koli disetujui, cetak ulang label', isi, href);
  PERFORM public._notif_peran(ARRAY['OWNER','SUPER_ADMIN'], NULL, 'Jumlah koli dikoreksi setelah berangkat', isi || ' · ' || k.alasan, href);
  IF EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status <> 'VOID') OR dibayar THEN
    PERFORM public._notif_peran(ARRAY['FINANCE'], NULL, 'Periksa tagihan: jumlah koli dikoreksi', isi, href);
  END IF;
  PERFORM public.log_audit('koli_koreksi_setuju', 'shipments', s.id, NULL, jsonb_build_object('resi', s.resi_no, 'dari', k.dari, 'ke', k.ke, 'dihapus', to_jsonb(hapus), 'catatan', why));
  RETURN jsonb_build_object('ok', true, 'status', 'DISETUJUI');
END $$;

-- Keadaan panel di halaman resi: boleh mengajukan / memutuskan, dan riwayat pengajuan.
CREATE FUNCTION public.koli_koreksi_info(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; s public.shipments; menunggu text;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','FINANCE','KEPALA_CABANG']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id;
  IF NOT FOUND OR NOT public.can_see(p_id) THEN RETURN NULL; END IF;
  SELECT status INTO menunggu FROM public.koli_koreksi WHERE shipment_id = p_id AND status IN ('MENUNGGU','MENUNGGU_FINANCE');
  RETURN jsonb_build_object(
    'koli', (SELECT count(*) FROM public.shipment_items WHERE shipment_id = p_id),
    'bolehAjukan', r = 'MITRA_POS' AND s.origin_id = public.my_branch() AND menunggu IS NULL AND public._koli_koreksi_halangan(s) IS NULL,
    'bolehPutus', CASE WHEN menunggu IS NULL THEN false WHEN r = 'SUPER_ADMIN' THEN true
                       WHEN r = 'HUB_MANAGER' THEN menunggu = 'MENUNGGU' AND s.dest_id = public.my_branch()
                       WHEN r = 'FINANCE' THEN menunggu = 'MENUNGGU_FINANCE' ELSE false END,
    'daftar', coalesce((SELECT jsonb_agg(jsonb_build_object('id', k.id, 'dari', k.dari, 'ke', k.ke, 'alasan', k.alasan, 'status', k.status, 'catatan', k.catatan,
        'oleh', (SELECT full_name FROM public.users WHERE id = k.diajukan_oleh), 'at', k.diajukan_at,
        'pemeriksa', (SELECT full_name FROM public.users WHERE id = k.diperiksa_oleh),
        'pemutus', (SELECT full_name FROM public.users WHERE id = k.diputus_oleh), 'dihapus', to_jsonb(k.barcode_dihapus)) ORDER BY k.diajukan_at DESC)
      FROM public.koli_koreksi k WHERE k.shipment_id = p_id), '[]'::jsonb));
END $$;

CREATE FUNCTION public.koli_koreksi_foto(p_kid uuid) RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','FINANCE','KEPALA_CABANG']);
  RETURN (SELECT foto FROM public.koli_koreksi WHERE id = p_kid AND public.can_see(shipment_id));
END $$;

REVOKE ALL ON FUNCTION public.koli_koreksi_ajukan(uuid, int, text, text), public.koli_koreksi_putuskan(uuid, boolean, text),
  public.koli_koreksi_info(uuid), public.koli_koreksi_foto(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.koli_koreksi_ajukan(uuid, int, text, text), public.koli_koreksi_putuskan(uuid, boolean, text),
  public.koli_koreksi_info(uuid), public.koli_koreksi_foto(uuid) TO authenticated;

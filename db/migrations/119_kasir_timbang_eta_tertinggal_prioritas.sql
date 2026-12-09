-- 119: (1) Kasir menginput berat/ukuran (peran Staf Gudang dihapus dari alur),
--      (2) Auto-ETA 5-10 hari, (3) Barang Tertinggal + jadwal ulang tanpa resi baru,
--      (4) peringatan prioritas (bypass PIC, barang tertinggal), (5) terusan: armada sendiri atau mitra ekspedisi,
--      (6) tujuan surat jalan PIC Kontainer / PIC Curah.

CREATE OR REPLACE FUNCTION pg_temp.ganti(p_name text, p_dari text, p_ke text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; d text; o oid;
BEGIN
  SELECT count(*), min(p.oid) INTO n, o FROM pg_proc p WHERE p.proname = p_name AND p.pronamespace = 'public'::regnamespace;
  IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % ditemukan % kali (harus 1).', p_name, n; END IF;
  d := pg_get_functiondef(o);
  IF position(p_ke IN d) > 0 AND position(p_dari IN d) = 0 THEN RETURN; END IF;
  IF position(p_dari IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', p_name, p_dari; END IF;
  EXECUTE replace(d, p_dari, p_ke);
END $$;

-- (1) Kasir boleh mengisi data timbang (berat per barang dan ukuran), cabang asal saja (can_see + _cek_lokasi tetap berlaku).
SELECT pg_temp.ganti('measure_shipment', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'']', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''MITRA_POS'']');
SELECT pg_temp.ganti('measure_item', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''DEPO'']', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''DEPO'',''MITRA_POS'']');
SELECT pg_temp.ganti('measure_items_bulk', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''DEPO'']', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''DEPO'',''MITRA_POS'']');
SELECT pg_temp.ganti('item_for_weighing', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''DEPO'']', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''WAREHOUSE'',''DEPO'',''MITRA_POS'']');

-- (2) Auto-ETA: kapal berangkat tanpa ETA diisi => perkiraan 5 sampai 10 hari (ETA = batas atas), ditandai otomatis.
ALTER TABLE public.manifests ADD COLUMN IF NOT EXISTS eta_auto boolean NOT NULL DEFAULT false;
ALTER TABLE public.manifests ADD COLUMN IF NOT EXISTS eta_min timestamptz;
ALTER TABLE public.manifests ADD COLUMN IF NOT EXISTS sj_tujuan text CHECK (sj_tujuan IN ('KONTAINER','CURAH'));
CREATE OR REPLACE FUNCTION public._manifest_auto_eta() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW.departed_at IS NOT NULL AND OLD.departed_at IS NULL AND NEW.eta IS NULL THEN
    NEW.eta_min := NEW.departed_at + interval '5 days'; NEW.eta := NEW.departed_at + interval '10 days'; NEW.eta_auto := true;
  ELSIF NEW.eta IS DISTINCT FROM OLD.eta AND NEW.eta IS NOT NULL THEN
    NEW.eta_auto := false; NEW.eta_min := NULL;  -- ETA diisi atau direvisi petugas
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS manifest_auto_eta ON public.manifests;
CREATE TRIGGER manifest_auto_eta BEFORE UPDATE ON public.manifests FOR EACH ROW EXECUTE FUNCTION public._manifest_auto_eta();

-- (3) Barang tertinggal
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS tertinggal_at timestamptz;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS tertinggal_note text;
CREATE TABLE IF NOT EXISTS public.peringatan_prioritas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jenis text NOT NULL CHECK (jenis IN ('BYPASS_PIC','TERTINGGAL')),
  branch_id uuid NOT NULL REFERENCES public.branches_partners(id),
  shipment_id uuid REFERENCES public.shipments(id),
  ref_id uuid, pesan text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), selesai_at timestamptz);
CREATE INDEX IF NOT EXISTS peringatan_aktif ON public.peringatan_prioritas(branch_id) WHERE selesai_at IS NULL;
ALTER TABLE public.peringatan_prioritas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.peringatan_prioritas FROM PUBLIC, anon, authenticated;

-- Quick Entry Admin Depo => peringatan prioritas ke cabang yang sama (Kasir).
CREATE OR REPLACE FUNCTION public._intake_prioritas() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.peringatan_prioritas(jenis, branch_id, ref_id, pesan)
  VALUES ('BYPASS_PIC', NEW.branch_id, NEW.id, 'Barang langsung dari PIC (' || NEW.code || '): ' || NEW.item_desc || '. Lengkapi data dan terbitkan resi.');
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS depo_intake_prioritas ON public.depo_intakes;
CREATE TRIGGER depo_intake_prioritas AFTER INSERT ON public.depo_intakes FOR EACH ROW EXECUTE FUNCTION public._intake_prioritas();
CREATE OR REPLACE FUNCTION public._intake_prioritas_selesai() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.status <> 'BARU' AND OLD.status = 'BARU' THEN
    UPDATE public.peringatan_prioritas SET selesai_at = now() WHERE jenis = 'BYPASS_PIC' AND ref_id = NEW.id AND selesai_at IS NULL; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS depo_intake_prioritas_selesai ON public.depo_intakes;
CREATE TRIGGER depo_intake_prioritas_selesai AFTER UPDATE ON public.depo_intakes FOR EACH ROW EXECUTE FUNCTION public._intake_prioritas_selesai();

-- Selesai bongkar: resi yang barangnya belum terpindai ditandai tertinggal, dicatat di pelacakan, dan peringatan dikirim ke cabang asal.
SELECT pg_temp.ganti('manifest_finish_unload',
  '  UPDATE public.manifests SET status = ''UNLOADED'', unloaded_at = now()',
  '  IF diff THEN
    FOR s IN SELECT sh.id, sh.resi_no, sh.origin_id FROM public.shipments sh WHERE sh.manifest_id = p_id AND EXISTS (
        SELECT 1 FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id
        WHERE mi.manifest_id = p_id AND i.shipment_id = sh.id AND mi.unload_scanned_at IS NULL) FOR UPDATE LOOP
      UPDATE public.shipments SET tertinggal_at = now(), tertinggal_note = nullif(trim(coalesce(p_note, '''')), '''') WHERE id = s.id;
      INSERT INTO public.tracking_logs(shipment_id, status, location, user_id) VALUES (s.id, ''EXCEPTION'', ''Gagal Terkirim (Barang Tertinggal) · '' || dname, auth.uid());
      INSERT INTO public.peringatan_prioritas(jenis, branch_id, shipment_id, ref_id, pesan)
      VALUES (''TERTINGGAL'', s.origin_id, s.id, p_id, ''Barang tertinggal di kapal/kontainer: resi '' || s.resi_no || ''. Jadwalkan ulang tanpa resi baru.'');
    END LOOP;
  END IF;
  UPDATE public.manifests SET status = ''UNLOADED'', unloaded_at = now()');

-- Bongkar: hasil pindai memuat resi dan arah (LOKAL atau TRANSIT) untuk badge dan animasi sukses.
SELECT pg_temp.ganti('manifest_scan_unload', 'RETURN jsonb_build_object(''scanned'', scanned, ''expected'', total);', 'RETURN jsonb_build_object(''scanned'', scanned, ''expected'', total) || coalesce((SELECT jsonb_build_object(''resi'', sh.resi_no, ''arah'', CASE WHEN lower(coalesce(sh.dest_regency, '''')) LIKE ''%'' || lower(coalesce((SELECT bp.city FROM public.branches_partners bp WHERE bp.id = m.dest_id), ''~'')) || ''%'' THEN ''LOKAL'' ELSE ''TRANSIT'' END, ''kota'', (SELECT bp.city FROM public.branches_partners bp WHERE bp.id = m.dest_id), ''tujuan'', coalesce(sh.dest_regency, '''')) FROM public.shipments sh WHERE sh.id = coalesce(sid, (SELECT i2.shipment_id FROM public.shipment_items i2 WHERE i2.barcode = c))), ''{}''::jsonb);');

-- manifest_get memuat penanda ETA otomatis dan tujuan surat jalan; Kasir atau Kepala gudang memilih PIC Kontainer / PIC Curah.
SELECT pg_temp.ganti('manifest_get', '''voyage'', m.voyage_no,', '''voyage'', m.voyage_no, ''etaAuto'', m.eta_auto, ''etaMin'', m.eta_min, ''sjTujuan'', m.sj_tujuan,');
CREATE OR REPLACE FUNCTION public.manifest_set_sj_tujuan(p_id uuid, p_tujuan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','HUB_MANAGER']);
  IF p_tujuan NOT IN ('KONTAINER','CURAH') THEN RAISE EXCEPTION 'Pilih tujuan surat jalan: PIC Kontainer atau PIC Curah.'; END IF;
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR NOT public.manifest_visible(p_id) THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan tugas Anda.'; END IF;
  IF m.status NOT IN ('OPEN','SEALED') THEN RAISE EXCEPTION 'Tujuan surat jalan hanya bisa diubah sebelum manifest berangkat.'; END IF;
  UPDATE public.manifests SET sj_tujuan = p_tujuan WHERE id = p_id;
  PERFORM public.log_audit('manifest_sj_tujuan', 'manifests', p_id, NULL, jsonb_build_object('tujuan', p_tujuan));
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.manifest_set_sj_tujuan(uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.manifest_set_sj_tujuan(uuid,text) TO authenticated;

-- Papan gudang memuat antrean terusan (TRANSIT yang sudah QC Lolos, belum dipilihkan armada atau mitra).
SELECT pg_temp.ganti('gudang_papan', 's.qc_status IS NULL AND s.closed_at IS NULL AND s.dest_id = br), ''[]''::jsonb));',
  's.qc_status IS NULL AND s.closed_at IS NULL AND s.dest_id = br), ''[]''::jsonb),
    ''terusan'', coalesce((SELECT jsonb_agg(jsonb_build_object(''id'', s.id, ''resiNo'', s.resi_no, ''tujuan'', coalesce(s.dest_regency, ''''),
        ''koli'', (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id), ''mode'', s.terusan_mode) ORDER BY s.resi_no)
      FROM public.shipments s WHERE s.final_dest_id IS NOT NULL AND s.qc_status = ''LOLOS'' AND s.terusan_mode IS NULL AND s.closed_at IS NULL AND s.dest_id = br), ''[]''::jsonb));');

-- Jadwalkan ulang resi tertinggal (tanpa resi baru): lepas dari manifest lama, kembali siap masuk manifest berikutnya.
CREATE OR REPLACE FUNCTION public.tertinggal_jadwal_ulang(p_id uuid, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; b uuid := public.my_branch();
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','HUB_MANAGER','SUPER_ADMIN']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR s.tertinggal_at IS NULL OR s.origin_id IS DISTINCT FROM b THEN RAISE EXCEPTION 'Resi tidak ditemukan, bukan dari cabang Anda, atau tidak berstatus barang tertinggal.'; END IF;
  DELETE FROM public.manifest_items WHERE shipment_item_id IN (SELECT id FROM public.shipment_items WHERE shipment_id = p_id);
  UPDATE public.shipments SET manifest_id = NULL, status = 'SORTED_INVOICED', tertinggal_at = NULL, tertinggal_note = NULL WHERE id = p_id;
  INSERT INTO public.tracking_logs(shipment_id, status, location, user_id) VALUES (p_id, 'SORTED_INVOICED', 'Dijadwalkan ulang (barang tertinggal)' || coalesce(' · ' || nullif(trim(p_note), ''), ''), auth.uid());
  UPDATE public.peringatan_prioritas SET selesai_at = now() WHERE jenis = 'TERTINGGAL' AND shipment_id = p_id AND selesai_at IS NULL;
  PERFORM public.log_audit('tertinggal_jadwal_ulang', 'shipments', p_id, NULL, jsonb_build_object('resi', s.resi_no));
  RETURN jsonb_build_object('ok', true, 'resi', s.resi_no);
END $$;

CREATE OR REPLACE FUNCTION public.tertinggal_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','HUB_MANAGER','SUPER_ADMIN']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', s.id, 'resiNo', s.resi_no, 'receiver', s.receiver_name, 'note', s.tertinggal_note, 'at', s.tertinggal_at,
      'manifest', (SELECT m.code FROM public.manifests m WHERE m.id = s.manifest_id)) ORDER BY s.tertinggal_at DESC)
    FROM public.shipments s WHERE s.tertinggal_at IS NOT NULL AND s.origin_id = public.my_branch()), '[]'::jsonb);
END $$;

-- Peringatan prioritas untuk cabang saya (dipakai banner di aplikasi).
CREATE OR REPLACE FUNCTION public.prioritas_saya() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch(); r text;
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','HUB_MANAGER','DEPO','SUPER_ADMIN']);
  RETURN jsonb_build_object('items', coalesce((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'jenis', p.jenis, 'pesan', p.pesan, 'at', p.created_at, 'shipmentId', p.shipment_id) ORDER BY p.created_at DESC)
    FROM public.peringatan_prioritas p WHERE p.branch_id = b AND p.selesai_at IS NULL
      AND ((p.jenis = 'BYPASS_PIC' AND r IN ('MITRA_POS','SUPER_ADMIN')) OR (p.jenis = 'TERTINGGAL' AND r IN ('MITRA_POS','HUB_MANAGER','SUPER_ADMIN')))), '[]'::jsonb));
END $$;

-- (5) Terusan transit: armada sendiri atau mitra ekspedisi (setelah QC lolos), tetap satu resi awal.
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS terusan_mode text CHECK (terusan_mode IN ('ARMADA','MITRA'));
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS terusan_mitra text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS terusan_mitra_resi text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS terusan_foto text;
CREATE OR REPLACE FUNCTION public.terusan_pilih(p_id uuid, p_mode text, p_mitra text DEFAULT NULL, p_mitra_resi text DEFAULT NULL, p_foto text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; b uuid := public.my_branch();
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','MITRA_POS']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR s.dest_id IS DISTINCT FROM b OR s.final_dest_id IS NULL THEN RAISE EXCEPTION 'Hanya resi TRANSIT yang tiba di cabang Anda yang bisa diteruskan.'; END IF;
  IF coalesce(s.qc_status, '') <> 'LOLOS' THEN RAISE EXCEPTION 'Terusan hanya setelah QC Lolos di gudang ini.'; END IF;
  IF p_mode NOT IN ('ARMADA','MITRA') THEN RAISE EXCEPTION 'Pilih Armada Sendiri atau Mitra Ekspedisi.'; END IF;
  IF p_mode = 'MITRA' THEN
    IF coalesce(length(trim(p_mitra)), 0) < 2 THEN RAISE EXCEPTION 'Isi nama mitra ekspedisi.'; END IF;
    IF coalesce(length(trim(p_mitra_resi)), 0) < 3 THEN RAISE EXCEPTION 'Isi nomor resi mitra.'; END IF;
    IF p_foto IS NULL OR p_foto !~ '^data:image/(jpeg|png|webp);base64,' OR length(p_foto) > 2000000 THEN RAISE EXCEPTION 'Foto serah terima ke mitra wajib dilampirkan.'; END IF;
  END IF;
  UPDATE public.shipments SET terusan_mode = p_mode, terusan_mitra = nullif(trim(p_mitra), ''), terusan_mitra_resi = nullif(trim(p_mitra_resi), ''),
    terusan_foto = CASE WHEN p_mode = 'MITRA' THEN p_foto END, partner_resi_no = coalesce(nullif(trim(p_mitra_resi), ''), partner_resi_no) WHERE id = p_id;
  INSERT INTO public.tracking_logs(shipment_id, status, location, user_id)
  VALUES (p_id, s.status, CASE p_mode WHEN 'ARMADA' THEN 'Diteruskan dengan armada Kamil Logistik' ELSE 'Diserahkan ke mitra ' || trim(p_mitra) || ' (resi mitra ' || trim(p_mitra_resi) || ')' END, auth.uid());
  PERFORM public.log_audit('terusan_pilih', 'shipments', p_id, NULL, jsonb_build_object('mode', p_mode, 'mitra', p_mitra));
  RETURN jsonb_build_object('ok', true);
END $$;

DO $$ DECLARE f text; BEGIN
  FOREACH f IN ARRAY ARRAY['tertinggal_jadwal_ulang(uuid,text)','tertinggal_list()','prioritas_saya()','terusan_pilih(uuid,text,text,text,text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;

-- Fungsi pemicu tidak boleh dipanggil langsung.
REVOKE ALL ON FUNCTION public._intake_prioritas() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._intake_prioritas_selesai() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._manifest_auto_eta() FROM PUBLIC, anon, authenticated;

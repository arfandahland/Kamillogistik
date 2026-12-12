-- 143: (1) Barang hanya boleh masuk manifest bila sudah lolos pemeriksaan gudang asal (origin_qc_status = 'LOLOS'),
--      kecuali jalur khusus (kendaraan, alat berat, resi terusan, leg kedua transit) yang otomatis dianggap lolos.
--      (2) Kendala RUSAK yang diselesaikan "LANJUT" mengembalikan barang ke stok siap kirim (QC jadi LOLOS).
CREATE OR REPLACE FUNCTION pg_temp.ganti2(p_name text, p_dari text, p_ke text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; d text; o oid;
BEGIN
  SELECT count(*), min(p.oid) INTO n, o FROM pg_proc p WHERE p.proname = p_name AND p.pronamespace = 'public'::regnamespace;
  IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % ditemukan % kali (harus 1).', p_name, n; END IF;
  d := pg_get_functiondef(o);
  IF position(p_ke IN d) > 0 THEN RETURN; END IF;
  IF position(p_dari IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', p_name, p_dari; END IF;
  EXECUTE replace(d, p_dari, p_ke);
END $$;

CREATE OR REPLACE FUNCTION public._qc_otomatis_jalur_khusus() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW.status = 'SORTED_INVOICED' AND NEW.origin_qc_status IS NULL AND (
       NEW.leg_from_id IS NOT NULL
    OR coalesce(NEW.vehicle->>'kategori', '') IN ('KENDARAAN','ALAT_BERAT')
    OR coalesce(NEW.extra, '{}'::jsonb) ? 'terusanDari') THEN
    NEW.origin_qc_status := 'LOLOS'; NEW.origin_qc_at := coalesce(NEW.origin_qc_at, now());
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_qc_otomatis_jalur_khusus ON public.shipments;
CREATE TRIGGER trg_qc_otomatis_jalur_khusus BEFORE INSERT OR UPDATE OF status, leg_from_id ON public.shipments
  FOR EACH ROW EXECUTE FUNCTION public._qc_otomatis_jalur_khusus();

UPDATE public.shipments SET origin_qc_status = 'LOLOS', origin_qc_at = coalesce(origin_qc_at, now())
 WHERE origin_qc_status IS NULL AND status = 'SORTED_INVOICED' AND manifest_id IS NULL AND (
       leg_from_id IS NOT NULL OR coalesce(vehicle->>'kategori', '') IN ('KENDARAAN','ALAT_BERAT') OR coalesce(extra, '{}'::jsonb) ? 'terusanDari');

SELECT pg_temp.ganti2('manifest_add',
  'IF s.status <> ''SORTED_INVOICED'' THEN',
  'IF s.status <> ''SORTED_INVOICED'' OR NOT (s.origin_qc_status = ''LOLOS'' OR s.leg_from_id IS NOT NULL) THEN');
SELECT pg_temp.ganti2('manifest_candidates',
  's.status = ''SORTED_INVOICED'' AND s.manifest_id IS NULL',
  's.status = ''SORTED_INVOICED'' AND s.manifest_id IS NULL AND (s.origin_qc_status = ''LOLOS'' OR s.leg_from_id IS NOT NULL)');
SELECT pg_temp.ganti2('manifest_siap_muat',
  's.status = ''SORTED_INVOICED'' AND s.manifest_id IS NULL',
  's.status = ''SORTED_INVOICED'' AND s.manifest_id IS NULL AND (s.origin_qc_status = ''LOLOS'' OR s.leg_from_id IS NOT NULL)');
SELECT pg_temp.ganti2('manifest_otomatis',
  's.status = ''SORTED_INVOICED'' AND s.manifest_id IS NULL',
  's.status = ''SORTED_INVOICED'' AND s.manifest_id IS NULL AND (s.origin_qc_status = ''LOLOS'' OR s.leg_from_id IS NOT NULL)');

SELECT pg_temp.ganti2('issue_resolve',
  '    PERFORM public.manifest_log(i.shipment_id, s.status, NULL, ''Kendala '' || public.issue_label(i.kind) || '' selesai, pengiriman dilanjutkan.'');',
  '    PERFORM public.manifest_log(i.shipment_id, s.status, NULL, ''Kendala '' || public.issue_label(i.kind) || '' selesai, pengiriman dilanjutkan.'');
    IF i.kind = ''RUSAK'' THEN
      UPDATE public.shipments SET origin_qc_status = ''LOLOS'', origin_qc_at = now(), origin_qc_by = auth.uid() WHERE id = i.shipment_id AND origin_qc_status IN (''RUSAK'',''KURANG'');
    END IF;');

-- Armada hanya untuk Kepala Operasional (dan Pemilik/Super Admin yang memantau).
SELECT pg_temp.ganti2('staff_fleet', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''HUB_MANAGER'',''MITRA_POS'',''KEPALA_OPS'']', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''KEPALA_OPS'']');

-- 157: Perbaikan temuan simulasi (13 Des 2026).
-- (a) QC RUSAK/KURANG pada jalur mana pun otomatis membuka kendala (penjaga di tabel, bukan hanya di gudang_asal_proses) + isi ulang yang terlewat.
-- (b) Serah terima driver ke PIC yang masih PENDING_ACK ditutup otomatis saat manifest sudah diterima/berangkat.
-- (c) login_guard_ok tidak boleh dipanggil anonim (dipanggil setelah masuk berhasil, jadi cukup untuk pengguna masuk).

-- (a) kendala otomatis
CREATE OR REPLACE FUNCTION public._qc_buka_kendala() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.origin_qc_status IN ('RUSAK','KURANG')
     AND NEW.origin_qc_status IS DISTINCT FROM OLD.origin_qc_status
     AND NOT EXISTS (SELECT 1 FROM public.shipment_issues WHERE shipment_id = NEW.id AND kind = 'RUSAK' AND status = 'OPEN') THEN
    INSERT INTO public.shipment_issues(shipment_id, kind, note, status_at_open, opened_by)
    VALUES (NEW.id, 'RUSAK',
      'QC gudang asal: ' || CASE NEW.origin_qc_status WHEN 'RUSAK' THEN 'barang rusak' ELSE 'jumlah barang kurang' END
        || coalesce(' - ' || nullif(trim(NEW.origin_qc_note), ''), ''),
      NEW.status, coalesce(NEW.origin_qc_by, auth.uid()));
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._qc_buka_kendala() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS shipments_qc_kendala ON public.shipments;
CREATE TRIGGER shipments_qc_kendala AFTER UPDATE OF origin_qc_status ON public.shipments
  FOR EACH ROW EXECUTE FUNCTION public._qc_buka_kendala();

INSERT INTO public.shipment_issues(shipment_id, kind, note, status_at_open, opened_by)
SELECT s.id, 'RUSAK',
  'QC gudang asal: ' || CASE s.origin_qc_status WHEN 'RUSAK' THEN 'barang rusak' ELSE 'jumlah barang kurang' END
    || coalesce(' - ' || nullif(trim(s.origin_qc_note), ''), ''),
  s.status, s.origin_qc_by
FROM public.shipments s
WHERE s.origin_qc_status IN ('RUSAK','KURANG')
  AND s.status NOT IN ('DELIVERED','CANCELLED')
  AND NOT EXISTS (SELECT 1 FROM public.shipment_issues i WHERE i.shipment_id = s.id AND i.kind = 'RUSAK')
ON CONFLICT DO NOTHING;

-- (b) serah terima ditutup saat manifest diterima
CREATE OR REPLACE FUNCTION public._handover_tutup_saat_manifest() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('IN_TRANSIT','ARRIVED','UNLOADED') THEN
    UPDATE public.handover_events h SET state = 'ACCEPTED', accepted_at = coalesce(h.accepted_at, now())
     WHERE h.state = 'PENDING_ACK'
       AND h.shipment_id IN (SELECT sh.id FROM public.shipments sh WHERE sh.manifest_id = NEW.id);
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._handover_tutup_saat_manifest() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS manifests_handover_tutup ON public.manifests;
CREATE TRIGGER manifests_handover_tutup AFTER UPDATE OF status ON public.manifests
  FOR EACH ROW EXECUTE FUNCTION public._handover_tutup_saat_manifest();

UPDATE public.handover_events h SET state = 'ACCEPTED', accepted_at = coalesce(h.accepted_at, now())
 WHERE h.state = 'PENDING_ACK'
   AND EXISTS (SELECT 1 FROM public.shipments sh JOIN public.manifests m ON m.id = sh.manifest_id
                WHERE sh.id = h.shipment_id AND m.status IN ('IN_TRANSIT','ARRIVED','UNLOADED'));

-- (c) login_guard_ok
REVOKE EXECUTE ON FUNCTION public.login_guard_ok(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.login_guard_ok(text) TO authenticated;

-- 120: Penempatan otomatis. Cabang dengan SATU gudang aktif (mis. Jakarta): resi yang tiba otomatis
--  masuk gudang itu (status DITEMPATKAN), Kepala gudang tinggal QC. Cabang dengan DUA gudang atau lebih
--  (mis. Makassar): tetap "Menunggu penempatan" sampai Kepala gudang memilih Gudang 1 atau 2.
CREATE OR REPLACE FUNCTION public._penempatan_otomatis() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE n int; gid uuid;
BEGIN
  IF NEW.placement_status = 'PENDING_PENEMPATAN' AND NEW.dest_id IS NOT NULL AND NEW.closed_at IS NULL
     AND NEW.status IN ('AT_DEST_HUB','AT_ORIGIN_HUB','ARRIVED_DEST_PORT')
     AND NEW.status IS DISTINCT FROM OLD.status THEN
    SELECT count(*), min(id::text)::uuid INTO n, gid FROM public.warehouses WHERE branch_id = NEW.dest_id AND is_active;
    IF n = 1 THEN
      NEW.warehouse_id := gid; NEW.placement_status := 'DITEMPATKAN'; NEW.placed_at := now();
    END IF;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._penempatan_otomatis() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS shipments_penempatan_otomatis ON public.shipments;
CREATE TRIGGER shipments_penempatan_otomatis BEFORE UPDATE OF status ON public.shipments
  FOR EACH ROW EXECUTE FUNCTION public._penempatan_otomatis();

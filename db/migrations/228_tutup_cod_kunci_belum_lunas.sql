-- 228 (keputusan pemilik, Des 2026): COD ditutup; barang belum lunas tidak boleh keluar dari gudang tujuan.
-- Menggantikan migrasi 135 (gerbang hanya tanda) dan aturan COD 212. Riwayat COD lama tetap tersimpan.
CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;

-- 1. COD ditutup untuk semua jalur (buat resi, ubah cara bayar, revisi).
CREATE FUNCTION public._tolak_cod() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW.extra->>'caraBayar' = 'COD' AND (TG_OP = 'INSERT' OR OLD.extra->>'caraBayar' IS DISTINCT FROM 'COD') THEN
    RAISE EXCEPTION 'COD sudah tidak tersedia. Pilih Transfer atau Tunai.'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_tolak_cod BEFORE INSERT OR UPDATE OF extra ON public.shipments FOR EACH ROW EXECUTE FUNCTION public._tolak_cod();

-- 2. Arti "lunas" (satu tempat).
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS lepas_darurat_at timestamptz,
  ADD COLUMN IF NOT EXISTS lepas_darurat_by uuid REFERENCES public.users(id), ADD COLUMN IF NOT EXISTS lepas_darurat_alasan text;

CREATE FUNCTION public._lunas(p_shipment uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; tagihan numeric; dibayar numeric;
BEGIN
  SELECT * INTO s FROM public.shipments WHERE id = p_shipment;
  IF NOT FOUND THEN RETURN false; END IF;
  IF s.company_id IS NOT NULL THEN RETURN true; END IF;  -- pelanggan tempo (PKS) ditagih Finance
  IF EXISTS (SELECT 1 FROM public.shipment_pay_gate g WHERE g.shipment_id = s.id) THEN RETURN true; END IF;
  IF EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status = 'PAID') THEN RETURN true; END IF;
  SELECT v.total INTO tagihan FROM public.invoices v WHERE v.shipment_id = s.id AND v.status <> 'VOID' ORDER BY v.created_at DESC LIMIT 1;
  tagihan := coalesce(tagihan, (s.extra->'tagihanKasir'->>'total')::numeric, 0);
  SELECT coalesce(sum(p.amount), 0) INTO dibayar FROM public.shipment_payments sp JOIN public.payments p ON p.id = sp.payment_id
    WHERE sp.shipment_id = s.id AND p.voided_at IS NULL;
  IF tagihan > 0 AND dibayar >= tagihan THEN RETURN true; END IF;
  -- Resi terusan tanpa ongkos tambahan mengikuti resi induknya.
  IF s.parent_id IS NOT NULL AND coalesce(s.forward_fee, 0) = 0 THEN RETURN public._lunas(s.parent_id); END IF;
  RETURN false;
END $$;
REVOKE ALL ON FUNCTION public._lunas(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public._gate_bayar(p_shipment uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments;
BEGIN
  SELECT * INTO s FROM public.shipments WHERE id = p_shipment;
  IF NOT FOUND OR s.lepas_darurat_at IS NOT NULL OR public._lunas(p_shipment) THEN RETURN; END IF;
  RAISE EXCEPTION 'Barang terkunci: resi % belum lunas. Minta Admin Keuangan cabang tujuan menandai "Sudah Bayar", atau Kasir cabang asal mencatat pembayarannya, dulu.', s.resi_no;
END $$;
REVOKE ALL ON FUNCTION public._gate_bayar(uuid) FROM PUBLIC, anon, authenticated;

-- 3. Jalur keluar lain yang belum dijaga: tutup resi, selesai oleh MV, dan serah terima ke Driver di gudang tujuan.
SELECT pg_temp._ganti('shipment_close', $a$IF s.status <> 'DELIVERED' THEN$a$, $b$IF s.status <> 'DELIVERED' THEN
    PERFORM public._gate_bayar(p_id);$b$);
SELECT pg_temp._ganti('mv_selesai_terima', $a$INSERT INTO public.proof_of_deliveries$a$, $b$PERFORM public._gate_bayar(s.id);
  INSERT INTO public.proof_of_deliveries$b$);

CREATE FUNCTION public._gate_serah_driver() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.employee_profiles e WHERE e.user_id = NEW.to_user_id AND e.role IN ('DRIVER','CONTAINER_DRIVER'))
     AND EXISTS (SELECT 1 FROM public.shipments s WHERE s.id = NEW.shipment_id AND s.status = 'AT_DEST_HUB' AND (s.final_dest_id IS NULL OR s.final_dest_id = s.dest_id)) THEN
    PERFORM public._gate_bayar(NEW.shipment_id);
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._gate_serah_driver() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER trg_gate_serah_driver BEFORE INSERT ON public.handover_events FOR EACH ROW EXECUTE FUNCTION public._gate_serah_driver();

-- Serah massal: resi belum lunas dilewati (tidak menggagalkan yang lain) dan jumlahnya dilaporkan.
SELECT pg_temp._ganti('handover_bulk', $a$AND status = 'AT_DEST_HUB'$a$, $b$AND status = 'AT_DEST_HUB' AND (lepas_darurat_at IS NOT NULL OR public._lunas(shipments.id) OR (final_dest_id IS NOT NULL AND final_dest_id <> dest_id))$b$);
SELECT pg_temp._ganti('handover_bulk', $a$jsonb_build_object('diserahkan', n)$a$, $b$jsonb_build_object('diserahkan', n, 'terkunci', (SELECT count(*) FROM public.shipments x WHERE x.manifest_id = p_manifest AND x.status = 'AT_DEST_HUB' AND x.lepas_darurat_at IS NULL AND NOT public._lunas(x.id) AND (x.final_dest_id IS NULL OR x.final_dest_id = x.dest_id)))$b$);
SELECT pg_temp._ganti('handover_bulk', $a$'Tidak ada resi di gudang tujuan yang siap diserahkan ke kurir.'$a$, $b$'Tidak ada resi yang siap diserahkan ke Driver. Resi yang belum lunas terkunci sampai ditandai Sudah Bayar.'$b$);

-- 4. Pintu darurat: hanya Pemilik (dan Super Admin), alasan wajib, tercatat. Tagihan tetap dianggap belum dibayar.
CREATE FUNCTION public.owner_lepas_barang(p_shipment uuid, p_alasan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE a text := btrim(coalesce(p_alasan, '')); resi text;
BEGIN
  PERFORM public.require_role(ARRAY['OWNER','SUPER_ADMIN']);
  IF length(a) < 10 OR length(a) > 300 THEN RAISE EXCEPTION 'Alasan wajib diisi, 10 sampai 300 huruf.'; END IF;
  UPDATE public.shipments SET lepas_darurat_at = now(), lepas_darurat_by = auth.uid(), lepas_darurat_alasan = a, updated_at = now()
    WHERE id = p_shipment AND status NOT IN ('DELIVERED','CANCELLED') RETURNING resi_no INTO resi;
  IF resi IS NULL THEN RAISE EXCEPTION 'Resi tidak ditemukan atau sudah selesai.'; END IF;
  IF public._lunas(p_shipment) THEN RAISE EXCEPTION 'Resi ini sudah lunas, tidak perlu pelepasan darurat.'; END IF;
  PERFORM public.log_audit('owner_lepas_barang', 'shipments', p_shipment, NULL, jsonb_build_object('resi', resi, 'alasan', a));
  RETURN jsonb_build_object('ok', true, 'resi', resi);
END $$;
REVOKE ALL ON FUNCTION public.owner_lepas_barang(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.owner_lepas_barang(uuid, text) TO authenticated;

-- 5. Daftar dan info bayar tujuan memakai arti "lunas" yang sama.
SELECT pg_temp._ganti('bayar_tujuan_set', $a$IF coalesce(s.extra->>'caraBayar', '') = 'COD' THEN RAISE EXCEPTION 'Resi COD dibayar ke kurir saat diantar, tidak memakai gerbang bayar.'; END IF;$a$, '');
SELECT pg_temp._ganti('bayar_tujuan_list', $a$ AND coalesce(s.extra->>'caraBayar', '') <> 'COD'$a$, '');
SELECT pg_temp._ganti('bayar_tujuan_list', $a$AND NOT EXISTS (SELECT 1 FROM public.shipment_pay_gate g WHERE g.shipment_id = s.id) AND NOT EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status = 'PAID')),$a$, $b$AND NOT public._lunas(s.id)),$b$);
SELECT pg_temp._ganti('bayar_tujuan_list', $a$(g.shipment_id IS NOT NULL OR EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status = 'PAID')) AS "sudahBayar",$a$, $b$public._lunas(s.id) AS "sudahBayar",$b$);
SELECT pg_temp._ganti('bayar_tujuan_list', $a$CASE WHEN p_tab = 'sudah' THEN (g.shipment_id IS NOT NULL OR EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status = 'PAID'))
                  ELSE (s.status <> 'DELIVERED' AND g.shipment_id IS NULL AND NOT EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status = 'PAID')) END$a$,
  $b$CASE WHEN p_tab = 'sudah' THEN public._lunas(s.id) ELSE (s.status <> 'DELIVERED' AND NOT public._lunas(s.id)) END$b$);
SELECT pg_temp._ganti('shipment_pay_info', $a$WHEN coalesce(s.extra->>'caraBayar', '') = 'COD' THEN 'COD' END$a$, 'END');
SELECT pg_temp._ganti('shipment_pay_info', $a$'sudahBayar', g.shipment_id IS NOT NULL OR EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = p_id AND v.status = 'PAID'),$a$,
  $b$'sudahBayar', public._lunas(p_id), 'darurat', CASE WHEN s.lepas_darurat_at IS NULL THEN NULL ELSE jsonb_build_object('at', s.lepas_darurat_at, 'alasan', s.lepas_darurat_alasan, 'oleh', (SELECT u.full_name FROM public.users u WHERE u.id = s.lepas_darurat_by)) END,$b$);

-- 6. Kartu antar Driver menampilkan status lunas, bukan COD.
SELECT pg_temp._ganti('driver_tugas', $a$(s.extra->>'caraBayar' = 'COD') AS cod, s.created_at AS dibuat$a$, $b$(public._lunas(s.id) OR s.lepas_darurat_at IS NOT NULL) AS lunas, s.created_at AS dibuat$b$);

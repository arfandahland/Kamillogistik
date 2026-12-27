\set ON_ERROR_STOP on
-- 228: arti "lunas", pintu darurat Pemilik, dan COD ditutup.
RESET ROLE;
DO $$ DECLARE v uuid; BEGIN
  SELECT id INTO v FROM public.shipments WHERE company_id IS NULL AND parent_id IS NULL AND status <> 'CANCELLED' ORDER BY resi_no LIMIT 1;
  PERFORM set_config('t.kl', v::text, false);
  DELETE FROM public.shipment_pay_gate WHERE shipment_id = v;
  DELETE FROM public.payment_allocations WHERE invoice_id IN (SELECT id FROM public.invoices WHERE shipment_id = v);
  UPDATE public.invoices SET status = 'VOID' WHERE shipment_id = v;
  DELETE FROM public.shipment_payments WHERE shipment_id = v;
  UPDATE public.shipments SET status = 'AT_DEST_HUB', lepas_darurat_at = NULL, extra = coalesce(extra, '{}'::jsonb) || '{"tagihanKasir":{"total":100000}}'::jsonb WHERE id = v;
  ASSERT NOT public._lunas(v), 'belum ada bayar: belum lunas';
END $$;
-- Tunai di loket: separuh belum lunas, penuh lunas
DO $$ DECLARE v uuid := current_setting('t.kl')::uuid; p uuid; BEGIN
  INSERT INTO public.payments(method, amount, verified_by, recorded_by) VALUES ('TUNAI', 40000, '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001') RETURNING id INTO p;
  INSERT INTO public.shipment_payments(shipment_id, payment_id, branch_id, kind) SELECT v, p, dest_id, 'LOKET' FROM public.shipments WHERE id = v;
  ASSERT NOT public._lunas(v), 'bayar sebagian: belum lunas';
  INSERT INTO public.payments(method, amount, verified_by, recorded_by) VALUES ('TUNAI', 60000, '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001') RETURNING id INTO p;
  INSERT INTO public.shipment_payments(shipment_id, payment_id, branch_id, kind) SELECT v, p, dest_id, 'LOKET' FROM public.shipments WHERE id = v;
  ASSERT public._lunas(v), 'loket menutup tagihan: lunas';
  UPDATE public.payments SET voided_at = now() WHERE id = p;
  ASSERT NOT public._lunas(v), 'pembayaran dibatalkan: belum lunas lagi';
END $$;
-- Pintu darurat: hanya Pemilik / Super Admin, alasan wajib
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.owner_lepas_barang(current_setting('t.kl')::uuid, 'Pelanggan lama, bayar besok')$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT t.fails($$select public.owner_lepas_barang(current_setting('t.kl')::uuid, 'pendek')$$, '10 sampai 300');
DO $$ BEGIN PERFORM public.owner_lepas_barang(current_setting('t.kl')::uuid, 'Pelanggan lama, bayar besok'); END $$;
RESET ROLE;
DO $$ DECLARE v uuid := current_setting('t.kl')::uuid; BEGIN
  PERFORM public._gate_bayar(v);
  ASSERT NOT public._lunas(v), 'dilepas darurat tetap tercatat belum lunas';
  BEGIN UPDATE public.shipments SET extra = extra || '{"caraBayar":"COD"}'::jsonb WHERE id = v; RAISE EXCEPTION 'harusnya ditolak';
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM LIKE '%COD sudah tidak tersedia%', SQLERRM; END;
END $$;
\echo 'KUNCI LUNAS LOLOS'

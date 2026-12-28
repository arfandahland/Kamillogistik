\set ON_ERROR_STOP on
-- 241: tempo mulai per pelanggan, rekap penjualan dengan PPh 23 dan faktur.
RESET ROLE;
INSERT INTO staff_invites(email, full_name, role) VALUES ('fin-ft@x.id','Finance FT','FINANCE');
INSERT INTO auth.users(id,email) VALUES ('00000000-0000-0000-0000-00000005f001','fin-ft@x.id');
INSERT INTO companies(name, top_days) VALUES ('PT Uji Tempo', 14);
SELECT set_config('t.c', (SELECT id::text FROM companies WHERE name='PT Uji Tempo'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim FT','0811','Penerima FT','0822','Makassar',1,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.s', a->>'id', false);
END $$;
SELECT t.fails(format('select public.keuangan_pelanggan_simpan(%L, 14, %L, NULL, true)', current_setting('t.c'), 'RESI'), 'izin');
SELECT t.as_user('00000000-0000-0000-0000-00000005f001');
SELECT t.fails(format('select public.keuangan_pelanggan_simpan(%L, 14, %L, %L, true)', current_setting('t.c'), 'RESI', '123'), '15 atau 16');
SELECT public.keuangan_pelanggan_simpan(current_setting('t.c')::uuid, 14, 'INVOICE', '01.234.567.8-901.000', true);
RESET ROLE;
UPDATE shipments SET company_id = current_setting('t.c')::uuid, created_at = now() - interval '10 days',
  extra = coalesce(extra, '{}'::jsonb) || '{"tagihanKasir":{"total":1011000,"ppn":11000}}'::jsonb WHERE id = current_setting('t.s')::uuid;
INSERT INTO invoices(invoice_no, shipment_id, company_id, calc_snapshot, total, due_date, created_at)
 VALUES ('INV-FT-1', current_setting('t.s')::uuid, current_setting('t.c')::uuid, '{}'::jsonb, 1011000, (now() AT TIME ZONE 'Asia/Makassar')::date + 5, now() - interval '6 days');
UPDATE invoices SET tempo_days = 14 WHERE invoice_no = 'INV-FT-1';
SELECT set_config('t.i', (SELECT id::text FROM invoices WHERE invoice_no='INV-FT-1'), false);
DO $$ BEGIN ASSERT (SELECT due_date = (created_at AT TIME ZONE 'Asia/Makassar')::date + 14 AND tempo_mulai = 'INVOICE' FROM invoices WHERE id = current_setting('t.i')::uuid), 'sebelum diterima: dari tanggal invoice'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-00000005f001');
SELECT t.fails(format('select public.invoice_diterima(%L, current_date + 3)', current_setting('t.i')), 'antara');
DO $$ DECLARE h date := (now() AT TIME ZONE 'Asia/Makassar')::date; r jsonb; x jsonb; BEGIN
  r := public.invoice_diterima(current_setting('t.i')::uuid, h - 1);
  ASSERT (r->>'jatuhTempo')::date = h - 1 + 14, 'dihitung dari tanggal diterima';
  PERFORM public.pajak_dokumen_simpan(current_setting('t.s')::uuid, '010.000-26.00000001', NULL);
  SELECT e INTO x FROM jsonb_array_elements(public.pajak_penjualan(h - 30, h)) e WHERE e->>'shipmentId' = current_setting('t.s');
  ASSERT (x->>'dpp')::bigint = 1000000 AND (x->>'ppn')::bigint = 11000 AND (x->>'pph23')::bigint = 20000 AND x->>'npwp' = '012345678901000'
     AND x->>'faktur' = '010.000-26.00000001' AND x->>'invoiceNo' = 'INV-FT-1' AND (x->>'lunas')::boolean = false, 'baris rekap: ' || x::text;
END $$;
RESET ROLE;
SELECT 'FINANCE TEMPO PAJAK LOLOS' AS hasil;

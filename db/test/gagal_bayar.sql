\set ON_ERROR_STOP on
-- 202: gagal bayar + tipe/lunas di detail manifest.
RESET ROLE;
INSERT INTO staff_invites(email, full_name, role, branch_id) VALUES ('fin-gb@x.id','Finance GB','FINANCE',(SELECT id FROM branches_partners WHERE code='JKT'));
INSERT INTO auth.users(id,email) VALUES ('00000000-0000-0000-0000-0000000000f5','fin-gb@x.id');
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim GB','0811','Penerima GB','0822','Makassar',1,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.gs', a->>'id', false);
END $$;
RESET ROLE;
DO $$ DECLARE mid uuid; iid uuid; BEGIN
  INSERT INTO manifests(origin_id, dest_id, status, mode, code) VALUES ((SELECT id FROM branches_partners WHERE code='JKT'), (SELECT id FROM branches_partners WHERE code='MKS'), 'OPEN', 'LAUT', 'MNF-TEST-GB') RETURNING id INTO mid;
  UPDATE shipments SET manifest_id = mid, extra = coalesce(extra,'{}'::jsonb) || '{"tipePelanggan":"MITRA","suratJalanKembali":true}'::jsonb WHERE id = current_setting('t.gs')::uuid;
  INSERT INTO manifest_items(manifest_id, shipment_item_id) SELECT mid, id FROM shipment_items WHERE shipment_id = current_setting('t.gs')::uuid;
  INSERT INTO invoices(invoice_no, shipment_id, billable_kg, calc_snapshot, total, status, due_date) VALUES ('INV-GB-1', current_setting('t.gs')::uuid, 50, '{}'::jsonb, 100000, 'UNPAID', current_date + 7) RETURNING id INTO iid;
  PERFORM set_config('t.gm', mid::text, false); PERFORM set_config('t.gi', iid::text, false);
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE j jsonb; BEGIN
  j := public.manifest_get(current_setting('t.gm')::uuid);
  ASSERT j->'shipments'->0->>'tipe' = 'MITRA', 'tipe MITRA tampil untuk Kasir: ' || j::text;
  ASSERT (j->'shipments'->0->>'lunas')::boolean = false, 'belum lunas';
  ASSERT (j->'shipments'->0->>'sjKembali')::boolean = true, 'surat jalan kembali';
END $$;
SELECT t.fails($$select public.invoice_gagal_bayar(current_setting('t.gi')::uuid, 'cek ditolak bank', false)$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-0000000000f5');
SELECT t.fails($$select public.invoice_gagal_bayar(current_setting('t.gi')::uuid, 'x', false)$$, 'minimal 5');
DO $$ BEGIN PERFORM public.invoice_gagal_bayar(current_setting('t.gi')::uuid, 'Cek ditolak bank, pelanggan belum respons', false); END $$;
DO $$ BEGIN
  ASSERT public.staff_list_invoices('GAGAL_BAYAR', NULL, 50)::text LIKE '%INV-GB-1%', 'tampil di filter gagal bayar';
  ASSERT public.staff_list_invoices(NULL, 'INV-GB-1', 50)->0->>'status' = 'GAGAL_BAYAR', 'status GAGAL_BAYAR';
  ASSERT public.staff_list_invoices('OVERDUE', NULL, 50)::text NOT LIKE '%INV-GB-1%', 'tidak masuk filter lain';
  ASSERT public.invoice_detail(current_setting('t.gi')::uuid)->>'gagalBayarNote' LIKE 'Cek ditolak%', 'detail memuat alasan';
  PERFORM public.invoice_gagal_bayar(current_setting('t.gi')::uuid, NULL, true);
  ASSERT public.staff_list_invoices(NULL, 'INV-GB-1', 50)->0->>'status' = 'UNPAID', 'kembali UNPAID';
END $$;
RESET ROLE;
-- Rekap SJ balik dan BAST (migrasi 203)
SELECT t.as_user('00000000-0000-0000-0000-0000000000f5');
DO $$ DECLARE j jsonb; BEGIN
  j := public.finance_sj_bast_rekap(current_date - 1, current_date + 1, NULL);
  ASSERT (j->'harian'->0->>'sj_wajib')::int >= 1, 'SJ wajib terhitung: ' || j::text;
  ASSERT j->'rincian' @> jsonb_build_array(jsonb_build_object('id', current_setting('t.gs'), 'kurangSj', true)), 'resi SJ wajib yang belum diserahkan muncul: ' || j::text;
END $$;
SELECT t.fails($$select public.finance_sj_bast_rekap(current_date, current_date - 3, NULL)$$, 'Rentang');
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.finance_sj_bast_rekap(current_date, current_date, NULL)$$, 'izin');
RESET ROLE;
-- Rekap pajak (migrasi 206): PPN keluaran dari tagihan Kasir
RESET ROLE;
UPDATE shipments SET extra = coalesce(extra,'{}'::jsonb) || jsonb_build_object('tagihanKasir', jsonb_build_object('total', 101100, 'ppn', 1100, 'at', now())) WHERE id = current_setting('t.gs')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-0000000000f5');
DO $$ DECLARE j jsonb; BEGIN
  j := public.finance_pajak_rekap(current_date - 1, current_date + 1);
  ASSERT (j->'keluaran'->>'ppn')::bigint >= 1100, 'PPN keluaran terhitung: ' || j::text;
  ASSERT j->'keluaran'->'items' @> jsonb_build_array(jsonb_build_object('dpp', 100000, 'ppn', 1100, 'total', 101100)), 'DPP = total - PPN: ' || j::text;
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.finance_pajak_rekap(current_date, current_date)$$, 'izin');
RESET ROLE;
-- 207: lunas manifest mengabaikan pembayaran dibatalkan dan menghitung konfirmasi Bayar Tujuan
RESET ROLE;
INSERT INTO shipment_pay_gate(shipment_id, method, amount, confirmed_by) SELECT current_setting('t.gs')::uuid, 'TUNAI', 1, '00000000-0000-0000-0000-000000000002' ON CONFLICT DO NOTHING;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ BEGIN
  ASSERT (public.manifest_get(current_setting('t.gm')::uuid)->'shipments'->0->>'lunas')::boolean = true, 'konfirmasi bayar tujuan dihitung lunas';
END $$;
RESET ROLE;
SELECT 'GAGAL BAYAR LOLOS' AS hasil;

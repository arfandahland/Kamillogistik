\set ON_ERROR_STOP on
-- 121: Finance melihat peringatan tempo habis dan tempo dekat; Kasir tidak.
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN PERFORM set_config('t.fin121', (public.owner_create_staff('fin121@uji.id','Finance 121','FINANCE',NULL,'Sandi1234'))->>'userId', false); END $$;
RESET ROLE;
INSERT INTO public.shipments(resi_no, segment, origin_id, dest_id, sender_name, receiver_name, status, dest_regency, mode)
SELECT 'TST-T-1','RITEL',(select id from public.branches_partners where code='JKT'),(select id from public.branches_partners where code='MKS'),'A','B','AT_ORIGIN_HUB','Kota Makassar','LAUT';
INSERT INTO public.invoices(invoice_no, shipment_id, billable_kg, calc_snapshot, total, due_date, status)
SELECT 'INV-T-LEWAT', id, 50, '{}'::jsonb, 100000, current_date - 2, 'UNPAID' FROM public.shipments WHERE resi_no='TST-T-1';
INSERT INTO public.invoices(invoice_no, shipment_id, billable_kg, calc_snapshot, total, due_date, status)
SELECT 'INV-T-DEKAT', id, 50, '{}'::jsonb, 200000, current_date + 2, 'UNPAID' FROM public.shipments WHERE resi_no='TST-T-1';
SELECT t.as_user(current_setting('t.fin121')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.prioritas_saya();
  ASSERT EXISTS (SELECT 1 FROM jsonb_array_elements(r->'items') x WHERE x->>'jenis' = 'TEMPO_HABIS'), 'Finance melihat tagihan lewat tempo: ' || r::text;
  ASSERT EXISTS (SELECT 1 FROM jsonb_array_elements(r->'items') x WHERE x->>'jenis' = 'TEMPO_DEKAT'), 'Finance melihat tagihan hampir jatuh tempo: ' || r::text;
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE r jsonb; BEGIN
  r := public.prioritas_saya();
  ASSERT NOT EXISTS (SELECT 1 FROM jsonb_array_elements(r->'items') x WHERE x->>'jenis' LIKE 'TEMPO%'), 'Kasir tidak melihat peringatan tempo';
END $$;
RESET ROLE;
DELETE FROM public.invoices WHERE invoice_no IN ('INV-T-LEWAT','INV-T-DEKAT');
DELETE FROM public.shipments WHERE resi_no = 'TST-T-1';

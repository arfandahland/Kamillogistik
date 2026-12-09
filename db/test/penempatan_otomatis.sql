\set ON_ERROR_STOP on
-- 120: cabang satu gudang menempatkan otomatis; cabang dua gudang menunggu pilihan.
RESET ROLE;
INSERT INTO public.shipments(resi_no, segment, origin_id, dest_id, sender_name, receiver_name, status, dest_regency, mode)
SELECT 'TST-P-1','RITEL',(select id from public.branches_partners where code='MKS'),(select id from public.branches_partners where code='JKT'),'A','B','ARRIVED_DEST_PORT','Jakarta','LAUT';
INSERT INTO public.shipments(resi_no, segment, origin_id, dest_id, sender_name, receiver_name, status, dest_regency, mode)
SELECT 'TST-P-2','RITEL',(select id from public.branches_partners where code='JKT'),(select id from public.branches_partners where code='MKS'),'A','B','LOADED','Kota Makassar','LAUT';
UPDATE public.shipments SET status='AT_DEST_HUB' WHERE resi_no IN ('TST-P-1','TST-P-2');
DO $$ BEGIN
  ASSERT (SELECT placement_status FROM public.shipments WHERE resi_no='TST-P-1') = 'DITEMPATKAN', 'Jakarta (1 gudang) langsung ditempatkan';
  ASSERT (SELECT warehouse_id FROM public.shipments WHERE resi_no='TST-P-1') IS NOT NULL, 'Jakarta terisi gudangnya';
  ASSERT (SELECT placement_status FROM public.shipments WHERE resi_no='TST-P-2') = 'PENDING_PENEMPATAN', 'Makassar (2 gudang) menunggu pilihan';
END $$;
DELETE FROM public.shipments WHERE resi_no IN ('TST-P-1','TST-P-2');

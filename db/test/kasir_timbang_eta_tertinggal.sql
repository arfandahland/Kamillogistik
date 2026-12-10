\set ON_ERROR_STOP on
-- 119: Kasir isi timbang, Auto-ETA 5-10 hari, barang tertinggal, peringatan prioritas, terusan armada/mitra.
RESET ROLE;
SELECT set_config('t.mks', (select id::text from public.branches_partners where code='MKS'), false), set_config('t.jkt', (select id::text from public.branches_partners where code='JKT'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.dp', (public.owner_create_staff('dp119@uji.id','Depo 119','DEPO',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.gm', (public.owner_create_staff('gm119@uji.id','Gudang 119','HUB_MANAGER',current_setting('t.mks')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.gj', (public.owner_create_staff('gj119@uji.id','Gudang JKT 119','HUB_MANAGER',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
END $$;
RESET ROLE;
-- resi di gudang asal Jakarta dengan 2 koli
INSERT INTO public.shipments(resi_no, segment, origin_id, dest_id, sender_name, receiver_name, status, dest_regency, mode)
VALUES ('TST-K-1','RITEL',current_setting('t.jkt')::uuid,current_setting('t.mks')::uuid,'A','B','AT_ORIGIN_HUB','Kota Makassar','LAUT');
INSERT INTO public.shipment_items(shipment_id, barcode) SELECT id, resi_no || '-01' FROM public.shipments WHERE resi_no='TST-K-1';
INSERT INTO public.shipment_items(shipment_id, barcode) SELECT id, resi_no || '-02' FROM public.shipments WHERE resi_no='TST-K-1';
SELECT set_config('t.k1', (select id::text from public.shipments where resi_no='TST-K-1'), false);
-- Sejak migrasi 123 Kasir hanya melihat timbang; Kepala gudang yang menginput
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.measure_shipment(current_setting('t.k1')::uuid, '[{"weightKg":10},{"weightKg":12}]'::jsonb)$$, 'izin');
SELECT t.as_user(current_setting('t.gj')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.measure_shipment(current_setting('t.k1')::uuid, '[{"weightKg":10,"lCm":50,"wCm":40,"hCm":30},{"weightKg":12}]'::jsonb);
  ASSERT (r->>'totalKg')::numeric = 22, 'Kepala gudang menyimpan berat total 22 kg: ' || r::text;
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT status FROM public.shipments WHERE id = current_setting('t.k1')::uuid) = 'SORTED_INVOICED', 'resi siap diinvoice setelah Kepala gudang isi timbang'; END $$;

-- Auto-ETA: berangkat tanpa ETA => 5 sampai 10 hari; ETA yang diisi petugas tidak ditimpa
INSERT INTO public.manifests(code, type, origin_id, dest_id, status, mode) VALUES ('TST-M-119','MASTER',current_setting('t.jkt')::uuid,current_setting('t.mks')::uuid,'SEALED','LAUT'), ('TST-M-120','MASTER',current_setting('t.jkt')::uuid,current_setting('t.mks')::uuid,'SEALED','LAUT');
UPDATE public.manifests SET status='IN_TRANSIT', departed_at = '2026-01-01 00:00+00' WHERE code='TST-M-119';
UPDATE public.manifests SET status='IN_TRANSIT', departed_at = '2026-01-01 00:00+00', eta = '2026-01-03 00:00+00' WHERE code='TST-M-120';
DO $$ DECLARE m public.manifests; BEGIN
  SELECT * INTO m FROM public.manifests WHERE code='TST-M-119';
  ASSERT m.eta_auto AND m.eta_min = '2026-01-06 00:00+00' AND m.eta = '2026-01-11 00:00+00', 'ETA otomatis 5 sampai 10 hari';
  SELECT * INTO m FROM public.manifests WHERE code='TST-M-120';
  ASSERT NOT m.eta_auto AND m.eta = '2026-01-03 00:00+00', 'ETA isian petugas tidak ditimpa';
END $$;

-- Quick Entry Admin Depo => peringatan prioritas ke cabang; selesai setelah Kasir mengambil
SELECT t.as_user(current_setting('t.dp')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.depo_intake_create('Budi','0811','Sari','0822','Makassar','Kardus 119',1,NULL,'MSKU9990001','x','data:image/jpeg;base64,/9j/AA==');
  PERFORM set_config('t.in', r->>'id', false);
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT count(*) FROM public.peringatan_prioritas WHERE jenis='BYPASS_PIC' AND ref_id = current_setting('t.in')::uuid AND selesai_at IS NULL) = 1, 'peringatan prioritas terbit'; END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ BEGIN
  ASSERT jsonb_array_length(public.prioritas_saya()->'items') >= 1, 'Kasir melihat peringatan prioritas';
  PERFORM public.depo_intake_set(current_setting('t.in')::uuid, 'AMBIL', NULL, NULL);
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT selesai_at FROM public.peringatan_prioritas WHERE ref_id = current_setting('t.in')::uuid) IS NOT NULL, 'peringatan selesai setelah diambil Kasir'; END $$;

-- Terusan: hanya resi TRANSIT yang lolos QC; mitra wajib nama, resi mitra, foto
INSERT INTO public.shipments(resi_no, segment, origin_id, dest_id, final_dest_id, sender_name, receiver_name, status, dest_regency, qc_status)
VALUES ('TST-K-2','RITEL',current_setting('t.jkt')::uuid,current_setting('t.mks')::uuid,current_setting('t.jkt')::uuid,'A','C','AT_DEST_HUB','Kendari',NULL);
SELECT set_config('t.k2', (select id::text from public.shipments where resi_no='TST-K-2'), false);
SELECT t.as_user(current_setting('t.gm')::uuid);
SELECT t.fails($$select public.terusan_pilih(current_setting('t.k2')::uuid, 'ARMADA')$$, 'QC Lolos');
RESET ROLE;
UPDATE public.shipments SET qc_status='LOLOS' WHERE resi_no='TST-K-2';
SELECT t.as_user(current_setting('t.gm')::uuid);
SELECT t.fails($$select public.terusan_pilih(current_setting('t.k2')::uuid, 'MITRA', 'Mitra Kendari', 'MTR-1', NULL)$$, 'Foto serah terima');
SELECT public.terusan_pilih(current_setting('t.k2')::uuid, 'MITRA', 'Mitra Kendari', 'MTR-1', 'data:image/jpeg;base64,/9j/AA==');
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT terusan_mode || terusan_mitra_resi FROM public.shipments WHERE resi_no='TST-K-2') = 'MITRAMTR-1', 'terusan mitra tersimpan'; END $$;
SELECT 'kasir_timbang_eta_tertinggal OK' AS hasil;

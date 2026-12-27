\set ON_ERROR_STOP on
-- 117: penempatan G1/G2, QC tujuan, bypass PIC. Cabang selalu dari akun.
RESET ROLE;
SELECT t.as_anon();
SELECT t.fails($$select public.gudang_papan()$$, 'permission denied');
RESET ROLE;
SELECT set_config('t.mks', (select id::text from public.branches_partners where code='MKS'), false), set_config('t.jkt', (select id::text from public.branches_partners where code='JKT'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.gm', (public.owner_create_staff('gd.mks@uji.id','Gudang Makassar','HUB_MANAGER',current_setting('t.mks')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.gj', (public.owner_create_staff('gd.jkt@uji.id','Gudang Jakarta','HUB_MANAGER',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.dp', (public.owner_create_staff('dp.mks@uji.id','Depo Makassar','DEPO',current_setting('t.mks')::uuid,'Sandi1234'))->>'userId', false);
END $$;
RESET ROLE;
-- dua resi yang tiba di Makassar (satu lokal, satu transit)
INSERT INTO public.shipments(resi_no, segment, origin_id, dest_id, sender_name, receiver_name, status, dest_regency)
VALUES ('TST-G-1','RITEL',current_setting('t.jkt')::uuid,current_setting('t.mks')::uuid,'A','B','AT_DEST_HUB','Kota Makassar'),
       ('TST-G-2','RITEL',current_setting('t.jkt')::uuid,current_setting('t.mks')::uuid,'A','C','AT_DEST_HUB','Kendari');
SELECT set_config('t.r1', (select id::text from public.shipments where resi_no='TST-G-1'), false), set_config('t.r2', (select id::text from public.shipments where resi_no='TST-G-2'), false);
SELECT set_config('t.g1', (select w.id::text from public.warehouses w where w.branch_id=current_setting('t.mks')::uuid and w.name='Gudang 1'), false);
SELECT t.as_user(current_setting('t.gm')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.gudang_papan();
  ASSERT jsonb_array_length(r->'gudang') = 2, 'Makassar punya dua gudang';
  ASSERT (SELECT count(*) FROM jsonb_array_elements(r->'pending') x WHERE x->>'resiNo' LIKE 'TST-G-%') = 2, 'dua resi menunggu penempatan';
  ASSERT (SELECT x->>'arah' FROM jsonb_array_elements(r->'pending') x WHERE x->>'resiNo'='TST-G-1') = 'LOKAL', 'Makassar = LOKAL';
  ASSERT (SELECT x->>'arah' FROM jsonb_array_elements(r->'pending') x WHERE x->>'resiNo'='TST-G-2') = 'TRANSIT', 'Kendari = TRANSIT';
  PERFORM public.gudang_tempatkan(ARRAY[current_setting('t.r1')::uuid, current_setting('t.r2')::uuid], current_setting('t.g1')::uuid);
  r := public.gudang_papan();
  ASSERT (SELECT count(*) FROM jsonb_array_elements(r->'pending') x WHERE x->>'resiNo' LIKE 'TST-G-%') = 0 AND (SELECT count(*) FROM jsonb_array_elements(r->'qc') x WHERE x->>'resiNo' LIKE 'TST-G-%') = 2, 'pindah ke antrean QC';
END $$;
SELECT t.fails($$select public.gudang_qc(current_setting('t.r1')::uuid, 'RUSAK', '')$$, 'Jelaskan kondisi');
SELECT t.fails($$select public.gudang_qc(current_setting('t.r1')::uuid, 'RUSAK', 'dus sobek')$$, 'wajib difoto');
SELECT public.foto_barang_simpan(current_setting('t.r1')::uuid, 'data:image/jpeg;base64,AAAA', NULL, 'foto biasa');
SELECT t.fails($$select public.gudang_qc(current_setting('t.r1')::uuid, 'RUSAK', 'dus sobek')$$, 'wajib difoto');
SELECT public.foto_barang_simpan(current_setting('t.r1')::uuid, 'data:image/jpeg;base64,AAAA', NULL, 'Kerusakan (tujuan): dus sobek');
SELECT public.gudang_qc(current_setting('t.r1')::uuid, 'RUSAK', 'dus sobek');
SELECT public.gudang_qc(current_setting('t.r2')::uuid, 'KURANG', 'kurang 1 koli');
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM jsonb_array_elements(public.gudang_papan()->'qc') x WHERE x->>'resiNo' LIKE 'TST-G-%') = 0, 'QC selesai';
END $$;
RESET ROLE;
-- gudang cabang lain tidak bisa menempatkan resi Makassar
SELECT t.as_user(current_setting('t.gj')::uuid);
SELECT t.fails($$select public.gudang_tempatkan(ARRAY[current_setting('t.r1')::uuid], current_setting('t.g1')::uuid)$$, 'bukan milik cabang');
RESET ROLE;
-- bypass PIC: hanya DEPO, alasan wajib
INSERT INTO public.shipments(resi_no, segment, origin_id, dest_id, sender_name, receiver_name, status, dest_regency)
VALUES ('TST-G-3','RITEL',current_setting('t.jkt')::uuid,current_setting('t.mks')::uuid,'A','D','AT_DEST_HUB','Kota Makassar');
SELECT set_config('t.r3', (select id::text from public.shipments where resi_no='TST-G-3'), false);
SELECT t.as_user(current_setting('t.gm')::uuid);
SELECT t.fails($$select public.pic_bypass(current_setting('t.r3')::uuid, 'darurat bongkar')$$, 'izin');
RESET ROLE;
SELECT t.as_user(current_setting('t.dp')::uuid);
SELECT t.fails($$select public.pic_bypass(current_setting('t.r3')::uuid, 'x')$$, 'Alasan bypass');
SELECT public.pic_bypass(current_setting('t.r3')::uuid, 'Bongkar langsung ke truk dooring');
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT placement_status FROM public.shipments WHERE resi_no='TST-G-3') = 'SIAP_KIRIM', 'bypass sukses'; ASSERT (SELECT count(*) FROM public.shipments WHERE resi_no IN ('TST-G-1','TST-G-2') AND placement_status='SIAP_KIRIM') = 2, 'siap kirim'; END $$;
\echo 'GUDANG PENEMPATAN LOLOS'

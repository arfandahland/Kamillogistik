\set ON_ERROR_STOP on
-- 115: jenis Admin Depo (kapal curah atau kapal kargo kontainer).
RESET ROLE;
SELECT set_config('t.jkt', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.dc', (public.owner_create_staff('depo.curah@uji.id','Depo Curah','DEPO',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.dk', (public.owner_create_staff('depo.kont@uji.id','Depo Kontainer','DEPO',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.kg', (public.owner_create_staff('gdg.jenis@uji.id','Gudang Jenis','WAREHOUSE',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM public.owner_set_depo_jenis(current_setting('t.dc')::uuid, 'CURAH');
  PERFORM public.owner_set_depo_jenis(current_setting('t.dk')::uuid, 'KONTAINER');
END $$;
SELECT t.fails($$select public.owner_set_depo_jenis(current_setting('t.kg')::uuid, 'CURAH')$$, 'bukan Admin depo');
SELECT t.fails($$select public.owner_set_depo_jenis(current_setting('t.dc')::uuid, 'UDARA')$$, 'tidak dikenal');
SELECT t.as_user(current_setting('t.dk')::uuid);
DO $$ BEGIN
  ASSERT public.staff_me()->>'depoJenis' = 'KONTAINER', 'akun depo kontainer membawa jenisnya';
END $$;
SELECT t.fails($$select public.owner_set_depo_jenis(current_setting('t.dk')::uuid, 'CURAH')$$, 'izin');
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  ASSERT (SELECT x->>'depoJenis' FROM jsonb_array_elements(public.owner_list_staff()) x WHERE x->>'name' = 'Depo Curah') = 'CURAH', 'daftar petugas memuat jenis depo';
END $$;
RESET ROLE;
-- 161: tonase dan nama kapal curah dicatat PIC Curah di cabang asal
RESET ROLE;
DO $$
DECLARE d uuid; u uuid := current_setting('t.dc')::uuid;
BEGIN
  SELECT id INTO d FROM public.branches_partners WHERE code <> 'JKT' LIMIT 1;
  INSERT INTO public.manifests (code, origin_id, dest_id, mode, status, sj_tujuan) VALUES ('MNF-CURAH-UJI', current_setting('t.jkt')::uuid, d, 'LAUT', 'SEALED', 'CURAH');
  PERFORM set_config('t.mc', (SELECT id::text FROM public.manifests WHERE code = 'MNF-CURAH-UJI'), false);
END $$;
SELECT t.as_user(current_setting('t.dc')::uuid);
SELECT t.fails($$select public.manifest_curah_set(current_setting('t.mc')::uuid, 'K', 5)$$, 'nama kapal');
SELECT t.fails($$select public.manifest_curah_set(current_setting('t.mc')::uuid, 'KM Sinar', 0)$$, 'Tonase');
DO $$ BEGIN PERFORM public.manifest_curah_set(current_setting('t.mc')::uuid, 'KM Sinar Laut', 12.5); END $$;
SELECT t.as_user(current_setting('t.dk')::uuid);
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT moda_detail->>'tonase' FROM public.manifests WHERE id = current_setting('t.mc')::uuid) = '12.5', 'tonase tersimpan';
  ASSERT (SELECT moda_detail->>'kapalCurah' FROM public.manifests WHERE id = current_setting('t.mc')::uuid) = 'KM Sinar Laut', 'nama kapal tersimpan';
END $$;
DELETE FROM public.manifests WHERE code = 'MNF-CURAH-UJI';

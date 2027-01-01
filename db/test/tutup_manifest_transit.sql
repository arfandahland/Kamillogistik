\set ON_ERROR_STOP on
-- 261: manifest ke kota tanpa petugas gudang ditutup MV / otomatis; manifest otomatis lewat hub.
RESET ROLE;
-- Kota mitra baru tanpa akun petugas, singgah di Makassar (seperti Manado).
INSERT INTO public.branches_partners (type, code, name, city, status) VALUES ('MITRA','ZMD','Mitra Uji Tanpa Petugas','Kota Uji','ACTIVE');
SELECT set_config('t.jk', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.mk', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false), set_config('t.tl', (SELECT id::text FROM public.branches_partners WHERE code='ZMD'), false);
UPDATE public.branches_partners SET transit_hub_id = current_setting('t.mk')::uuid WHERE code = 'ZMD';
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.kj', (public.owner_create_staff('kasir.tm@uji.id','Kasir TM','MITRA_POS',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.mj', (public.owner_create_staff('mv.jkt.tm@uji.id','MV JKT TM','MV',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.mm', (public.owner_create_staff('mv.mks.tm@uji.id','MV MKS TM','MV',current_setting('t.mk')::uuid,'Sandi1234'))->>'userId', false);
END $$;

-- Empat resi: dua ke kota yang singgah di Makassar (satu FCL), satu ke Makassar, satu lagi untuk jalur langsung.
CREATE OR REPLACE FUNCTION pg_temp.resi(p_dest uuid, p_nama text) RETURNS uuid LANGUAGE plpgsql AS $f$
DECLARE r jsonb;
BEGIN
  r := public.create_shipment_full(p_dest,'LAUT','Pengirim TM','0811',p_nama,'0822','Jl. Uji No. 1','{"province":"Gorontalo","regency":"Kota Gorontalo","district":"Kota Barat","village":"Buladu","code":"75.71.01.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Kain","extra":{"asuransi":false,"packingKayu":"TOLAK","rincian":[{"nama":"Kain","qty":1}],"ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  RETURN (r->>'id')::uuid;
END $f$;
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ BEGIN
  PERFORM set_config('t.a', pg_temp.resi(current_setting('t.tl')::uuid, 'Transit A')::text, false);
  PERFORM set_config('t.f', pg_temp.resi(current_setting('t.tl')::uuid, 'Penuh F')::text, false);
  PERFORM set_config('t.m', pg_temp.resi(current_setting('t.mk')::uuid, 'Makassar M')::text, false);
END $$;
RESET ROLE;
UPDATE shipments SET status = 'SORTED_INVOICED', origin_qc_status = 'LOLOS' WHERE id IN (current_setting('t.a')::uuid, current_setting('t.f')::uuid, current_setting('t.m')::uuid);
UPDATE shipments SET extra = extra || '{"fclLangsung":"true"}'::jsonb WHERE id = current_setting('t.f')::uuid;
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ DECLARE g jsonb; r jsonb; BEGIN
  SELECT x INTO g FROM jsonb_array_elements(public.manifest_siap_lewat_hub()) x WHERE x->>'dest' = 'MKS' AND x->>'mode' = 'LAUT';
  ASSERT g IS NOT NULL AND (g->>'resi')::int >= 2, 'kelompok lewat Makassar muncul';
  r := public.manifest_otomatis('MKS', 'LAUT', true);
  ASSERT (r->>'ditambah')::int >= 2, 'barang transit dan Makassar masuk';
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT dest_id = current_setting('t.mk')::uuid AND final_dest_id = current_setting('t.tl')::uuid AND manifest_id IS NOT NULL FROM shipments WHERE id = current_setting('t.a')::uuid), 'resi transit ikut manifest Makassar, tujuan akhir tetap';
  ASSERT (SELECT manifest_id IS NULL AND dest_id = current_setting('t.tl')::uuid FROM shipments WHERE id = current_setting('t.f')::uuid), 'FCL tidak dibelokkan';
END $$;

-- Jalur langsung: satu resi (FCL) lewat manifest otomatis biasa ke kota tanpa petugas.
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.manifest_otomatis('ZMD', 'LAUT');
  PERFORM set_config('t.mf', r->>'id', false);
  PERFORM public.manifest_seal((r->>'id')::uuid, 'SEAL-TM');
END $$;
SELECT t.as_user(current_setting('t.mj')::uuid);
DO $$ BEGIN
  PERFORM public.manifest_depart(current_setting('t.mf')::uuid, 'KM Uji', now(), now() + interval '5 days', true);
  ASSERT public.mv_manifest_bisa_tutup(current_setting('t.mf')::uuid), 'MV boleh menutup';
END $$;
SELECT t.as_user(current_setting('t.mm')::uuid);
SELECT t.fails(format($$select public.mv_manifest_tutup(%L::uuid)$$, current_setting('t.mf')), 'bukan tugas');
SELECT t.as_user(current_setting('t.kj')::uuid);
SELECT t.fails(format($$select public.mv_manifest_tutup(%L::uuid)$$, current_setting('t.mf')), '');
SELECT t.as_user(current_setting('t.mj')::uuid);
DO $$ BEGIN PERFORM public.mv_manifest_tutup(current_setting('t.mf')::uuid); END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status FROM manifests WHERE id = current_setting('t.mf')::uuid) = 'UNLOADED', 'manifest tertutup';
  ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.f')::uuid) = 'ARRIVED_DEST_PORT', 'resi tercatat tiba';
END $$;

-- Tutup otomatis: manifest masih di perjalanan, resinya selesai.
UPDATE manifests SET status = 'IN_TRANSIT', unloaded_at = NULL WHERE id = current_setting('t.mf')::uuid;
UPDATE shipments SET status = 'DELIVERED' WHERE id = current_setting('t.f')::uuid;
DO $$ BEGIN ASSERT (SELECT status FROM manifests WHERE id = current_setting('t.mf')::uuid) = 'UNLOADED', 'tertutup otomatis'; END $$;

-- Kota dengan petugas gudang tidak ikut ditutup MV maupun otomatis.
DO $$ BEGIN ASSERT NOT public._tanpa_petugas_gudang(current_setting('t.jk')::uuid), 'JKT punya petugas'; END $$;

\set ON_ERROR_STOP on
-- 214: timbang banyak resi dengan data sama + satu foto bersama.
RESET ROLE;
SELECT set_config('t.jk', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.mk', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.ka', (public.owner_create_staff('kasir.tb@uji.id','Kasir TB','MITRA_POS',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.hb', (public.owner_create_staff('hub.tb@uji.id','Hub TB','HUB_MANAGER',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_user(current_setting('t.ka')::uuid);
DO $$ DECLARE r jsonb; i int; BEGIN
  FOR i IN 1..3 LOOP
    r := public.create_shipment_full(current_setting('t.mk')::uuid,'LAUT','Budi','0811','Sari '||i,'0822','Jl. Perintis No. 1, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.01.1001"}'::jsonb, 2, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
      '{"contents":"Kain","extra":{"asuransi":false,"packingKayu":"TOLAK","rincian":[{"nama":"Kain","qty":2}],"ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
    PERFORM set_config('t.rs'||i, r->>'id', false);
    PERFORM set_config('t.no'||i, r->>'resiNo', false);
  END LOOP;
END $$;
RESET ROLE;
UPDATE public.shipments SET status = 'AT_ORIGIN_HUB' WHERE id IN (current_setting('t.rs1')::uuid, current_setting('t.rs2')::uuid, current_setting('t.rs3')::uuid);
SELECT t.as_user(current_setting('t.hb')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.timbang_antrean();
  ASSERT jsonb_array_length(r) >= 3, 'antrean memuat resi belum ditimbang: ' || r::text;
  r := public.timbang_banyak_resi(ARRAY[current_setting('t.no1'), current_setting('t.no2')], 30, 40, 40, 40, 'data:image/jpeg;base64,/9j/4AAQSkZJRg==', NULL);
  ASSERT (r->>'resi')::int = 2 AND (r->>'koli')::int = 4 AND (r->>'totalKg')::numeric = 120 AND (r->>'selesai')::int = 2, 'dua resi empat koli 120 kg: ' || r::text;
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM public.shipment_items WHERE shipment_id IN (current_setting('t.rs1')::uuid, current_setting('t.rs2')::uuid) AND weight_kg = 30) = 4, 'semua koli tercatat 30 kg';
  ASSERT (SELECT status FROM public.shipments WHERE id = current_setting('t.rs1')::uuid) = 'SORTED_INVOICED', 'resi selesai jadi Sudah ditimbang';
  ASSERT (SELECT count(*) FROM public.timbang_foto_bersama) = 1, 'foto disimpan satu kali';
  ASSERT (SELECT count(*) FROM public.shipment_item_photos WHERE bersama_id IS NOT NULL AND shipment_id IN (current_setting('t.rs1')::uuid, current_setting('t.rs2')::uuid)) = 2, 'tiap resi dapat rujukan foto';
END $$;
SELECT t.as_user(current_setting('t.hb')::uuid);
DO $$ DECLARE f text; id1 uuid; BEGIN
  SELECT (x->>'id')::uuid INTO id1 FROM jsonb_array_elements(public.foto_barang_list(current_setting('t.rs1')::uuid)) x LIMIT 1;
  f := public.foto_barang_ambil(id1);
  ASSERT f LIKE 'data:image/jpeg%', 'foto bersama terbaca lewat resi: ' || coalesce(f, 'null');
END $$;
SELECT t.fails($$select public.timbang_banyak_resi(ARRAY[current_setting('t.no1')], 30)$$, 'sudah selesai ditimbang');
SELECT t.fails($$select public.timbang_banyak_resi(ARRAY['TIDAKADA-1'], 30)$$, 'tidak ditemukan');
SELECT t.as_user(current_setting('t.ka')::uuid);
SELECT t.fails($$select public.timbang_banyak_resi(ARRAY[current_setting('t.no3')], 30)$$, 'Kepala Gudang');
RESET ROLE;
SELECT 'TIMBANG BANYAK RESI LOLOS' AS hasil;

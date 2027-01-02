\set ON_ERROR_STOP on
-- 262: Pindai Pintar memberi saran sesuai peran/status, mencatat lokasi, dan tidak memperluas hak lihat.
RESET ROLE;
SELECT set_config('t.jk', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false), set_config('t.mk', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false), set_config('t.sb', (SELECT id::text FROM public.branches_partners WHERE code='SUB'), false);
UPDATE public.branches_partners SET lat = -6.2468, lng = 106.8525 WHERE code = 'JKT';
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.kj', (public.owner_create_staff('kasir.pp@uji.id','Kasir PP','MITRA_POS',current_setting('t.jk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.kg', (public.owner_create_staff('gudang.pp@uji.id','Gudang PP','HUB_MANAGER',current_setting('t.mk')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.ks', (public.owner_create_staff('kasir.sby.pp@uji.id','Kasir SBY PP','MITRA_POS',current_setting('t.sb')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.create_shipment_full(current_setting('t.mk')::uuid,'LAUT','Pengirim PP','0811','Penerima PP','0822','Jl. Uji No. 1','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Tamalanrea","village":"Parang Loe","code":"73.71.14.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Kain","extra":{"asuransi":false,"packingKayu":"TOLAK","rincian":[{"nama":"Kain","qty":1}],"ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM set_config('t.r', r->>'id', false);
END $$;
RESET ROLE;
UPDATE shipments SET status = 'SORTED_INVOICED', origin_qc_status = 'LOLOS' WHERE id = current_setting('t.r')::uuid;
SELECT set_config('t.no', (SELECT resi_no FROM shipments WHERE id = current_setting('t.r')::uuid), false);
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.pindai_pintar(current_setting('t.no'), -6.2468, 106.8525, 20);
  ASSERT (r->>'ok')::boolean AND r->>'tombol' = 'Masukkan ke manifest' AND jsonb_array_length(r->'awas') = 0, 'kasir asal: masukkan manifest';
  r := public.manifest_otomatis('MKS', 'LAUT');
  r := public.pindai_pintar(current_setting('t.no'), -5.1146, 119.5166, 20);
  ASSERT r->>'tombol' = 'Buka manifest untuk disegel', 'manifest terbuka';
  ASSERT (r->'awas')::text LIKE '%km dari gudang%', 'HP jauh dari gudang diperingatkan';
END $$;
-- Gudang lain yang bukan asal atau tujuan tidak melihat apa pun, tetapi pindaiannya tercatat.
SELECT t.as_user(current_setting('t.ks')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.pindai_pintar(current_setting('t.no'));
  ASSERT NOT (r->>'ok')::boolean AND r->'resiNo' IS NULL, 'cabang lain ditolak';
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT EXISTS (SELECT 1 FROM public.pindai_log WHERE shipment_id = current_setting('t.r')::uuid AND NOT dikenali), 'pindai salah tempat tercatat';
  ASSERT (SELECT count(*) FROM public.pindai_log WHERE user_id = current_setting('t.kj')::uuid) = 1, 'pindai ganda semenit dicatat sekali';
  ASSERT (SELECT status FROM public.shipments WHERE id = current_setting('t.r')::uuid) = 'SORTED_INVOICED', 'status tidak berubah oleh pindai';
END $$;
SELECT set_config('t.mf', (SELECT manifest_id::text FROM public.shipments WHERE id = current_setting('t.r')::uuid), false);
UPDATE manifests SET status = 'ARRIVED' WHERE id = current_setting('t.mf')::uuid;
SELECT t.as_user(current_setting('t.kg')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.pindai_pintar(current_setting('t.no'));
  ASSERT r->>'tombol' = 'Bongkar: turunkan barang ini', 'gudang tujuan diminta bongkar: ' || r::text;
  ASSERT jsonb_array_length(public.pindai_riwayat(current_setting('t.r')::uuid)) >= 2, 'riwayat pindai';
END $$;
RESET ROLE;
UPDATE manifests SET status = 'UNLOADED' WHERE id = current_setting('t.mf')::uuid;
UPDATE shipments SET status = 'AT_DEST_HUB' WHERE id = current_setting('t.r')::uuid;
DELETE FROM pindai_log WHERE user_id = current_setting('t.kg')::uuid;
SELECT t.as_user(current_setting('t.kg')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.pindai_pintar(current_setting('t.no'));
  ASSERT r->>'tombol' = 'Sortir ke tujuan akhir', 'di hub: sortir: ' || r::text;
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT NOT has_function_privilege('anon', 'public.pindai_pintar(text,double precision,double precision,integer)', 'execute'), 'anon tidak boleh';
  ASSERT NOT has_table_privilege('authenticated', 'public.pindai_log', 'select'), 'tabel tertutup';
END $$;

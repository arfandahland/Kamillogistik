\set ON_ERROR_STOP on
-- 073/102: Admin depo memvalidasi fisik (catatan barang, rekonsiliasi), tidak membuat resi, tanpa akses keuangan.
RESET ROLE;
SELECT set_config('t.jkt', (SELECT id::text FROM public.branches_partners WHERE code = 'JKT'), false),
       set_config('t.sub', (SELECT id::text FROM public.branches_partners WHERE code = 'SUB'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT t.fails($$select public.owner_create_staff('depo.tanpa@uji.id','Depo Tanpa Cabang','DEPO',NULL,'Sandi1234')$$, 'Pilih cabang');
DO $$ BEGIN
  PERFORM set_config('t.depo', (public.owner_create_staff('depo.sub@uji.id','Admin Depo Surabaya','DEPO',current_setting('t.sub')::uuid,'Sandi1234'))->>'userId', false);
END $$;

DO $$ BEGIN
  PERFORM set_config('t.kasird', (public.owner_create_staff('kasir.depo@uji.id','Kasir Surabaya','MITRA_POS',current_setting('t.sub')::uuid,'Sandi1234'))->>'userId', false);
END $$;
-- Admin depo tidak membuat resi, tidak menyusun manifest, tidak membatalkan resi
SELECT t.as_user(current_setting('t.depo')::uuid);
SELECT t.fails($$select public.create_shipment_full(current_setting('t.jkt')::uuid,'LAUT','Budi','0811','Sari','0822','Jl. Sudirman No. 1, Jakarta','{"province":"DKI Jakarta","regency":"Kota Jakarta Pusat","district":"Tanah Abang","village":"Bendungan Hilir","code":"31.71.01.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Sparepart","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb)$$, 'izin');
SELECT t.fails($$select public.manifest_create('JKT', 'LAUT', NULL, NULL, NULL, NULL, 'x')$$, 'izin');
SELECT t.fails($$select public.invoice_issue(gen_random_uuid(), 'KG', 30, 2000, '[]'::jsonb, 7, NULL)$$, 'izin');
SELECT t.fails($$select public.owner_create_staff('x.hrd@uji.id','X','HRD',NULL,'Sandi1234')$$, 'izin');
-- Kondisi C: catatan barang langsung ke depo, diteruskan ke Kasir
DO $$ DECLARE r jsonb; BEGIN
  -- tanpa nomor kontainer atau tanpa foto: ditolak (aturan emas: barang fisik harus ada)
  BEGIN PERFORM public.depo_intake_create('Budi','0811','Sari','0822','Jakarta','Sparepart motor',2,15,NULL,'x','data:image/jpeg;base64,/9j/AA=='); RAISE EXCEPTION 'harus ditolak'; EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM LIKE '%nomor kontainer%', 'tanpa kontainer ditolak: ' || SQLERRM; END;
  BEGIN PERFORM public.depo_intake_create('Budi','0811','Sari','0822','Jakarta','Sparepart motor',2,15,'MSKU123','x',NULL); RAISE EXCEPTION 'harus ditolak'; EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM LIKE '%Foto fisik%', 'tanpa foto ditolak: ' || SQLERRM; END;
  BEGIN PERFORM public.depo_intake_create('Budi','0811','Sari','0822','Jakarta','Sparepart motor',0,15,'MSKU123','x','data:image/jpeg;base64,/9j/AA=='); RAISE EXCEPTION 'harus ditolak'; EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM LIKE '%minimal 1%', 'koli 0 ditolak: ' || SQLERRM; END;
  r := public.depo_intake_create('Budi','0811','Sari','0822','Jakarta','Sparepart motor',2,15,'MSKU1234567','datang langsung','data:image/jpeg;base64,/9j/AA==');
  PERFORM set_config('t.intake', r->>'id', false);
  ASSERT jsonb_array_length(public.depo_intake_list('BARU')->'items') >= 1, 'catatan tampil di daftar depo';
END $$;
SELECT t.fails($$select public.depo_intake_set(current_setting('t.intake')::uuid, 'RESI', NULL, NULL)$$, 'Kasir');
-- Kasir mengambil lalu membuat resi
SELECT t.as_user(current_setting('t.kasird')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  ASSERT jsonb_array_length(public.depo_intake_list('BARU')->'items') >= 1, 'kasir melihat antrean dari depo';
  PERFORM public.depo_intake_set(current_setting('t.intake')::uuid, 'AMBIL', NULL, NULL);
  r := public.create_shipment_full(current_setting('t.jkt')::uuid,'LAUT','Budi','0811','Sari','0822','Jl. Sudirman No. 1, Jakarta','{"province":"DKI Jakarta","regency":"Kota Jakarta Pusat","district":"Tanah Abang","village":"Bendungan Hilir","code":"31.71.01.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Sparepart","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM set_config('t.rd', r->>'id', false);
  PERFORM public.depo_intake_set(current_setting('t.intake')::uuid, 'RESI', (r->>'id')::uuid, 'resi terbit');
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT status FROM public.depo_intakes WHERE id = current_setting('t.intake')::uuid) = 'RESI_DIBUAT', 'catatan jadi resi'; END $$;
SELECT t.as_user(current_setting('t.depo')::uuid);
SELECT t.fails($$select public.shipment_cancel(current_setting('t.rd')::uuid, 'Depo mencoba batalkan')$$, 'izin');
-- Kondisi A dan B: daftar akan tiba dan siap muat
DO $$ BEGIN
  ASSERT public.depo_inbound() IS NOT NULL AND public.depo_outbound() IS NOT NULL, 'daftar inbound dan outbound terbaca';
END $$;
-- Beranda Admin Depo
DO $$ DECLARE d jsonb; BEGIN
  d := public.depo_dashboard();
  ASSERT d ? 'akanTiba' AND d ? 'siapBongkar' AND d ? 'intakeBaru' AND d ? 'selisihTerbuka' AND d ? 'tren', 'bentuk beranda depo lengkap';
  ASSERT jsonb_array_length(d->'tren') = 7, 'tren tujuh hari';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.depo_dashboard()$$, 'izin');
RESET ROLE;

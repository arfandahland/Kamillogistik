\set ON_ERROR_STOP on
-- 228: skenario COD di berkas ini meniru data lama (sebelum COD ditutup), jadi penjaganya dimatikan sementara.
RESET ROLE;
ALTER TABLE public.shipments DISABLE TRIGGER trg_tolak_cod;
-- 103-106: cabang aktif, invoice hanya Finance Pusat, gerbang bayar cabang tujuan, PKS Net 30, Tutup Kas,
-- Serah ke Kasir (dokumen), jalur kendaraan/alat berat tanpa timbang, bacaan Kasir.
RESET ROLE;
CREATE OR REPLACE FUNCTION t.resi(p uuid) RETURNS text LANGUAGE sql SECURITY DEFINER AS $f$ SELECT resi_no FROM public.shipments WHERE id = p $f$;
GRANT EXECUTE ON FUNCTION t.resi(uuid) TO PUBLIC;
SELECT set_config('t.jkt', (SELECT id::text FROM public.branches_partners WHERE code='JKT'), false),
       set_config('t.mks', (SELECT id::text FROM public.branches_partners WHERE code='MKS'), false),
       set_config('t.sub', (SELECT id::text FROM public.branches_partners WHERE code='SUB'), false);

-- ---------- A. Master cabang: tiga titik operasional aktif ----------
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM public.branches_partners WHERE type = 'HUB' AND status = 'ACTIVE' AND code IN ('JKT','MKS','SUB')) = 3, 'Jakarta, Makassar, Surabaya aktif';
  -- Balikpapan dan Morowali dinonaktifkan migrasi 103; uji transit (kendala_transit.sql) mengaktifkannya kembali sebagai data uji.
END $$;

-- ---------- Akun uji ----------
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.kj', (public.owner_create_staff('kasir.kk.jkt@uji.id','Kasir KK Jakarta','MITRA_POS',current_setting('t.jkt')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.fp', (public.owner_create_staff('finpusat.kk@uji.id','Finance Pusat KK','FINANCE',NULL,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.fm', (public.owner_create_staff('fkeu.kk.mks@uji.id','Admin Keuangan KK Makassar','FINANCE_CABANG',current_setting('t.mks')::uuid,'Sandi1234'))->>'userId', false);
  PERFORM set_config('t.fs', (public.owner_create_staff('fkeu.kk.sub@uji.id','Admin Keuangan KK Surabaya','FINANCE_CABANG',current_setting('t.sub')::uuid,'Sandi1234'))->>'userId', false);
END $$;
SELECT t.fails($$select public.owner_create_staff('fkeu.nobranch@uji.id','Tanpa Cabang','FINANCE_CABANG',NULL,'Sandi1234')$$, 'cabang');

-- Resi uji (Kasir Jakarta → Makassar): retail transfer, retail COD, dan resi PKS
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ DECLARE a jsonb; b jsonb; c jsonb; BEGIN
  a := public.create_shipment_full(current_setting('t.mks')::uuid,'LAUT','Pengirim Retail','0811','Penerima Retail','0822','Jl. Pettarani No. 1, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Mebel","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  b := public.create_shipment_full(current_setting('t.mks')::uuid,'LAUT','Pengirim COD','0811','Penerima COD','0822','Jl. Pettarani No. 2, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Mebel","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"COD"}}'::jsonb);
  PERFORM set_config('t.r1', a->>'id', false); PERFORM set_config('t.rcod', b->>'id', false);
END $$;
RESET ROLE;
UPDATE public.shipment_items SET weight_kg = 40 WHERE shipment_id IN (current_setting('t.r1')::uuid, current_setting('t.rcod')::uuid);
UPDATE public.shipments SET origin_qc_status = 'LOLOS', status = 'SORTED_INVOICED' WHERE id IN (current_setting('t.r1')::uuid, current_setting('t.rcod')::uuid);

-- ---------- B. Invoice hanya Finance Pusat ----------
SELECT t.as_user(current_setting('t.kj')::uuid);
SELECT t.fails($$select public.invoice_issue(current_setting('t.r1')::uuid, 'KG', 40, 2500)$$, 'izin');
SELECT t.fails($$select public.staff_list_invoices()$$, 'izin');
SELECT t.fails($$select public.record_payment(gen_random_uuid(), 'TUNAI', 1000)$$, 'izin');
SELECT t.fails($$select public.invoice_hardcopy(gen_random_uuid())$$, 'izin');
SELECT t.as_user(current_setting('t.fm')::uuid);
SELECT t.fails($$select public.invoice_issue(current_setting('t.r1')::uuid, 'KG', 40, 2500)$$, 'izin');
SELECT t.fails($$select public.staff_list_invoices()$$, 'izin');
SELECT t.fails($$select public.record_payment(gen_random_uuid(), 'TUNAI', 1000)$$, 'izin');

-- ---------- C. Kasir mencatat pembayaran di loket (tanpa invoice) ----------
SELECT t.as_user(current_setting('t.kj')::uuid);
SELECT t.fails($$select public.kasir_catat_bayar(current_setting('t.r1')::uuid, 'KARTU', 1000)$$, 'tunai atau transfer');
SELECT t.fails($$select public.kasir_catat_bayar(current_setting('t.r1')::uuid, 'TRANSFER', 100000)$$, 'referensi');
SELECT t.fails($$select public.kasir_catat_bayar(current_setting('t.r1')::uuid, 'TUNAI', 0)$$, 'jumlah');
SELECT t.as_user(current_setting('t.fm')::uuid);
SELECT t.fails($$select public.kasir_catat_bayar(current_setting('t.r1')::uuid, 'TUNAI', 1000)$$, 'izin');
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ DECLARE k jsonb; BEGIN
  PERFORM public.kasir_catat_bayar(current_setting('t.r1')::uuid, 'TUNAI', 60000, NULL, 'DP di loket');
  k := public.kas_terbuka();
  ASSERT (k->>'tunai')::bigint = 60000 AND (k->>'jumlah')::int = 1, 'kas terbuka memuat pembayaran loket: ' || k::text;
END $$;

-- Finance Pusat menerbitkan invoice; pembayaran loket otomatis teralokasi
SELECT t.as_user(current_setting('t.fp')::uuid);
DO $$ DECLARE m jsonb; d jsonb; BEGIN
  m := public.invoice_issue(current_setting('t.r1')::uuid, 'KG', 50, 2000);
  ASSERT (m->>'total')::bigint = 100000, 'total invoice 100000: ' || m::text;
  d := public.invoice_detail((m->>'id')::uuid);
  ASSERT (d->>'outstanding')::bigint = 40000, 'pembayaran loket 60000 teralokasi, sisa 40000: ' || d::text;
  PERFORM set_config('t.inv1', m->>'id', false);
END $$;
SELECT t.as_user(current_setting('t.kj')::uuid);
SELECT t.fails($$select public.invoice_detail(current_setting('t.inv1')::uuid)$$, 'izin');

-- ---------- D. Gerbang bayar cabang tujuan ----------
RESET ROLE;
UPDATE public.shipments SET status = 'AT_DEST_HUB' WHERE id IN (current_setting('t.r1')::uuid, current_setting('t.rcod')::uuid);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
-- Migrasi 135: belum lunas hanya diberi tanda, tidak lagi mengunci pengantaran.
SELECT t.fails($$select public.advance_shipment(current_setting('t.r1')::uuid, 'OUT_FOR_DELIVERY')$$, 'belum lunas');  -- 228
RESET ROLE;
UPDATE public.shipments SET status = 'AT_DEST_HUB' WHERE id = current_setting('t.r1')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT t.fails($$select public.advance_shipment(current_setting('t.rcod')::uuid, 'OUT_FOR_DELIVERY')$$, 'belum lunas');  -- 228: COD lama pun tidak dikecualikan
-- Admin Keuangan cabang lain tidak boleh; cabang tujuan boleh
SELECT t.as_user(current_setting('t.fs')::uuid);
SELECT t.fails($$select public.bayar_tujuan_set(current_setting('t.r1')::uuid, 'TUNAI', 40000)$$, 'bukan tujuan');
SELECT t.as_user(current_setting('t.kj')::uuid);
SELECT t.fails($$select public.bayar_tujuan_set(current_setting('t.r1')::uuid, 'TUNAI', 40000)$$, 'bukan tujuan');
SELECT t.as_user(current_setting('t.fm')::uuid);
DO $$ DECLARE l jsonb; BEGIN
  l := public.bayar_tujuan_list('belum');
  ASSERT l::text LIKE '%' || t.resi(current_setting('t.r1')::uuid) || '%', 'resi terkunci tampil di daftar belum bayar';
END $$;
SELECT t.fails($$select public.bayar_tujuan_set(current_setting('t.r1')::uuid, 'TRANSFER', 40000)$$, 'referensi');
SELECT t.fails($$select public.bayar_tujuan_set(current_setting('t.r1')::uuid, 'TUNAI', 0)$$, 'jumlah');
SELECT t.fails($$select public.bayar_tujuan_set(current_setting('t.r1')::uuid, 'GRATIS')$$, 'cara bayar');
-- 228: resi COD lama kini memakai gerbang bayar yang sama (tidak lagi ditolak di sini).
DO $$ BEGIN PERFORM public.bayar_tujuan_set(current_setting('t.r1')::uuid, 'TUNAI', 40000, NULL, 'pelunasan di tujuan'); END $$;
SELECT t.fails($$select public.bayar_tujuan_set(current_setting('t.r1')::uuid, 'TUNAI', 40000)$$, 'sudah ditandai');
DO $$ DECLARE l jsonb; BEGIN
  l := public.bayar_tujuan_list('sudah');
  ASSERT l::text LIKE '%' || t.resi(current_setting('t.r1')::uuid) || '%', 'resi muncul di daftar sudah bayar';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN ASSERT public.advance_shipment(current_setting('t.r1')::uuid, 'OUT_FOR_DELIVERY')->>'status' = 'OUT_FOR_DELIVERY', 'setelah Sudah Bayar barang boleh diantar'; END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status FROM public.invoices WHERE id = current_setting('t.inv1')::uuid) = 'PAID', 'pembayaran tujuan melunasi invoice: ' || (SELECT status FROM public.invoices WHERE id = current_setting('t.inv1')::uuid);
  ASSERT EXISTS (SELECT 1 FROM public.audit_logs WHERE action = 'bayar_tujuan_set'), 'gerbang bayar diaudit';
END $$;

-- ---------- E. PKS: bebas gerbang, Net 30 setelah Surat Jalan Kembali, antrean Finance, tagih WA ----------
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN
  PERFORM set_config('t.co', public.owner_save_customer(NULL, 'PT Mitra PKS KK', 'Bu Pic', '081234567890', 'pic@pks.id', 'Jakarta', 30, 0, 'ACTIVE', NULL)::text, false);
END $$;
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ DECLARE a jsonb; b jsonb; BEGIN
  a := public.create_shipment_full(current_setting('t.mks')::uuid,'LAUT','PT Mitra PKS KK','0811','Penerima PKS','0822','Jl. Pettarani No. 3, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, current_setting('t.co')::uuid, NULL,
    '{"contents":"Alat","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":true,"caraBayar":"TRANSFER"}}'::jsonb);
  b := public.create_shipment_full(current_setting('t.mks')::uuid,'LAUT','PT Mitra PKS KK','0811','Penerima PKS 2','0822','Jl. Pettarani No. 4, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, current_setting('t.co')::uuid, NULL,
    '{"contents":"Alat","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM set_config('t.pks1', a->>'id', false); PERFORM set_config('t.pks2', b->>'id', false);
END $$;
SELECT t.fails($$select public.kasir_catat_bayar(current_setting('t.pks1')::uuid, 'TUNAI', 1000)$$, 'PKS');
RESET ROLE;
UPDATE public.shipment_items SET weight_kg = 40 WHERE shipment_id IN (current_setting('t.pks1')::uuid, current_setting('t.pks2')::uuid);
UPDATE public.shipments SET status = 'AT_DEST_HUB' WHERE id IN (current_setting('t.pks1')::uuid, current_setting('t.pks2')::uuid);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN ASSERT public.advance_shipment(current_setting('t.pks1')::uuid, 'OUT_FOR_DELIVERY')->>'status' = 'OUT_FOR_DELIVERY', 'PKS bebas gerbang bayar'; END $$;
SELECT t.as_user(current_setting('t.fm')::uuid);
SELECT t.fails($$select public.bayar_tujuan_set(current_setting('t.pks1')::uuid, 'TUNAI', 1000)$$, 'PKS');
RESET ROLE;
UPDATE public.shipments SET status = 'DELIVERED' WHERE id IN (current_setting('t.pks1')::uuid, current_setting('t.pks2')::uuid);
DO $$ BEGIN
  ASSERT NOT EXISTS (SELECT 1 FROM public.pks_billing WHERE shipment_id = current_setting('t.pks1')::uuid), 'perlu SJ kembali: hitung mundur belum mulai saat diterima';
  ASSERT (SELECT sj_source FROM public.pks_billing WHERE shipment_id = current_setting('t.pks2')::uuid) = 'TANPA_SJ', 'tanpa SJ kembali: mulai saat diterima';
END $$;
-- Antrean Finance
SELECT t.as_user(current_setting('t.fp')::uuid);
DO $$ DECLARE q jsonb; BEGIN
  q := public.pks_antrean();
  ASSERT jsonb_array_length(q->'siap') = 1 AND q->'siap'->0->>'resiNo' = t.resi(current_setting('t.pks2')::uuid), 'siap terbit: resi tanpa SJ: ' || q::text;
  ASSERT jsonb_array_length(q->'menunggu') = 1 AND q->'menunggu'->0->>'resiNo' = t.resi(current_setting('t.pks1')::uuid), 'menunggu SJ: resi yang SJ-nya belum kembali';
  ASSERT (q->'siap'->0->>'sisaHari')::int = 30, 'hitung mundur 30 hari';
END $$;
-- Kasir mencatat SJ kembali diterima → hitung mundur mulai
SELECT t.as_user(current_setting('t.kj')::uuid);
SELECT t.fails($$select public.kasir_terima_dokumen(current_setting('t.pks1')::uuid, 'SJ_KEMBALI', 'x')$$, 'nama');
SELECT t.fails($$select public.kasir_terima_dokumen(current_setting('t.r1')::uuid, 'SJ_KEMBALI', 'Kurir Budi')$$, 'tidak memerlukan');
SELECT t.fails($$select public.kasir_terima_dokumen(NULL, 'SJ_KEMBALI', 'Kurir Budi')$$, 'Pilih resi');
DO $$ DECLARE d jsonb; BEGIN
  d := public.kasir_dokumen_list();
  ASSERT d::text LIKE '%' || t.resi(current_setting('t.pks1')::uuid) || '%', 'SJ yang ditunggu tampil di daftar Kasir';
  PERFORM public.kasir_terima_dokumen(current_setting('t.pks1')::uuid, 'SJ_KEMBALI', 'Kurir Budi', 'SJ bertanda tangan');
  PERFORM public.kasir_terima_dokumen(NULL, 'DOKUMEN', 'Kurir Budi', 'Bundel faktur');
END $$;
SELECT t.fails($$select public.kasir_terima_dokumen(current_setting('t.pks1')::uuid, 'SJ_KEMBALI', 'Kurir Budi')$$, 'sudah tercatat');
SELECT t.as_user(current_setting('t.fm')::uuid);
SELECT t.fails($$select public.kasir_terima_dokumen(NULL, 'DOKUMEN', 'Kurir Budi')$$, 'izin');
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT sj_source FROM public.pks_billing WHERE shipment_id = current_setting('t.pks1')::uuid) = 'SJ_KASIR', 'SJ diterima Kasir memulai hitung mundur';
  ASSERT (SELECT due_date FROM public.pks_billing WHERE shipment_id = current_setting('t.pks1')::uuid) = (now() AT TIME ZONE 'Asia/Makassar')::date + 30, 'jatuh tempo = tanggal SJ + 30 hari';
END $$;
SELECT t.as_user(current_setting('t.fp')::uuid);
SELECT t.fails($$select public.pks_antrean()$$, 'xx') WHERE false;
DO $$ DECLARE q jsonb; m jsonb; l jsonb; r jsonb; BEGIN
  q := public.pks_antrean();
  ASSERT jsonb_array_length(q->'siap') = 2 AND jsonb_array_length(q->'menunggu') = 0, 'dua resi PKS siap terbit';
  m := public.invoice_issue(current_setting('t.pks1')::uuid, 'KG', 40, 3000);
  ASSERT (m->>'total')::bigint = 150000, 'total invoice PKS: ' || m::text;
  ASSERT (public.invoice_detail((m->>'id')::uuid)->>'dueDate')::date = (now() AT TIME ZONE 'Asia/Makassar')::date + 30, 'jatuh tempo invoice PKS mengikuti hitung mundur';
  ASSERT jsonb_array_length(public.pks_antrean()->'siap') = 1, 'sesudah terbit keluar dari antrean';
  l := public.staff_list_invoices('UNPAID');
  ASSERT l->0->>'mitra' = 'PT Mitra PKS KK' AND l->0->>'hpPic' = '081234567890' AND l->0->>'pic' = 'Bu Pic', 'daftar invoice memuat mitra dan PIC untuk tagih WA: ' || l::text;
  r := public.finance_rekening();
  ASSERT jsonb_typeof(r) = 'array', 'rekening pusat tersedia';
END $$;
SELECT t.as_user(current_setting('t.kj')::uuid);
SELECT t.fails($$select public.pks_antrean()$$, 'izin');
SELECT t.fails($$select public.finance_rekening()$$, 'izin');

-- ---------- F. Tutup Kas ----------
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ DECLARE k jsonb; BEGIN
  PERFORM public.kasir_catat_bayar(current_setting('t.rcod')::uuid, 'TRANSFER', 25000, 'BCA Budi', NULL);
  k := public.kas_terbuka();
  ASSERT (k->>'tunai')::bigint = 60000 AND (k->>'transfer')::bigint = 25000 AND (k->>'jumlah')::int = 2, 'rekap kas sebelum tutup: ' || k::text;
END $$;
SELECT t.fails($$select public.kas_tutup(-5)$$, 'uang tunai');
SELECT t.fails($$select public.kas_tutup(50000)$$, 'berbeda');
DO $$ DECLARE r jsonb; BEGIN
  r := public.kas_tutup(55000, 'Kurang Rp5.000, kembalian pelanggan');
  ASSERT (r->>'selisih')::bigint = -5000, 'selisih tercatat: ' || r::text;
  PERFORM set_config('t.kas1', r->>'id', false);
END $$;
SELECT t.fails($$select public.kas_tutup(0)$$, 'Belum ada pembayaran');
DO $$ BEGIN ASSERT (public.kas_terbuka()->>'jumlah')::int = 0, 'kas terbuka kosong setelah tutup'; END $$;
SELECT t.fails($$select public.kas_cocokkan(current_setting('t.kas1')::uuid, 'DICOCOKKAN')$$, 'izin');
SELECT t.as_user(current_setting('t.fm')::uuid);
SELECT t.fails($$select public.kas_cocokkan(current_setting('t.kas1')::uuid, 'DICOCOKKAN')$$, 'izin');
DO $$ BEGIN ASSERT jsonb_array_length(public.kas_list('SELISIH')->'items') = 0, 'Admin Keuangan cabang melihat daftar kas cabangnya'; END $$;
SELECT t.as_user(current_setting('t.fp')::uuid);
DO $$ BEGIN ASSERT public.kas_list()->'items'->0->>'status' = 'TERKUNCI' AND (public.kas_list()->'items'->0->>'selisih')::bigint = -5000, 'Finance Pusat melihat penutupan kas semua cabang'; END $$;
SELECT t.fails($$select public.kas_cocokkan(current_setting('t.kas1')::uuid, 'SELISIH')$$, 'alasan');
SELECT t.fails($$select public.kas_cocokkan(current_setting('t.kas1')::uuid, 'LAIN')$$, 'Status');
DO $$ BEGIN PERFORM public.kas_cocokkan(current_setting('t.kas1')::uuid, 'DICOCOKKAN', 'Sesuai mutasi'); END $$;
SELECT t.fails($$select public.kas_cocokkan(current_setting('t.kas1')::uuid, 'DICOCOKKAN')$$, 'sudah dicocokkan');
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM public.payments WHERE closing_id = current_setting('t.kas1')::uuid) = 2, 'pembayaran terkunci pada penutupan kas';
  ASSERT EXISTS (SELECT 1 FROM public.audit_logs WHERE action = 'kas_tutup') AND EXISTS (SELECT 1 FROM public.audit_logs WHERE action = 'kas_cocokkan'), 'tutup dan cocok kas diaudit';
END $$;

-- ---------- G. Serah ke Kasir (paket) ----------
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ BEGIN ASSERT jsonb_typeof(public.my_pending_handovers()) = 'array', 'Kasir dapat membaca serah terima menunggu'; END $$;

-- ---------- H. Jalur kendaraan dan alat berat: lewati timbang ----------
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ DECLARE v jsonb; n jsonb; BEGIN
  v := public.create_shipment_full(current_setting('t.mks')::uuid,'LAUT','Pengirim Mobil','0811','Penerima Mobil','0822','Jl. Pettarani No. 5, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, '{"kategori":"KENDARAAN"}'::jsonb,
    '{"contents":"Mobil","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  n := public.create_shipment_full(current_setting('t.mks')::uuid,'LAUT','Pengirim Biasa','0811','Penerima Biasa','0822','Jl. Pettarani No. 6, Makassar','{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb, 1, NULL, NULL, 'DROPOFF', NULL, NULL, NULL,
    '{"contents":"Mebel","extra":{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}}'::jsonb);
  PERFORM set_config('t.veh', v->>'id', false); PERFORM set_config('t.biasa', n->>'id', false);
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status FROM public.shipments WHERE id = current_setting('t.veh')::uuid) = 'SORTED_INVOICED', 'kendaraan langsung siap kirim (tanpa timbang)';
  ASSERT (SELECT status FROM public.shipments WHERE id = current_setting('t.biasa')::uuid) = 'CREATED', 'barang biasa tetap mulai dari CREATED';
  ASSERT EXISTS (SELECT 1 FROM public.tracking_logs WHERE shipment_id = current_setting('t.veh')::uuid AND status = 'SORTED_INVOICED'), 'linimasa kendaraan mencatat siap kirim';
  ASSERT EXISTS (SELECT 1 FROM public.audit_logs WHERE action = 'lewati_timbang' AND entity_id = current_setting('t.veh')::uuid), 'lewati timbang diaudit';
END $$;

-- ---------- I. Bacaan Kasir: kendala, COD, klaim, pelanggan ----------
SELECT t.as_user(current_setting('t.kj')::uuid);
DO $$ BEGIN
  ASSERT jsonb_typeof(public.issue_list()) IS NOT NULL, 'Kasir membuka daftar kendala';
  ASSERT public.issue_count() IS NOT NULL, 'Kasir membaca jumlah kendala';
  ASSERT public.cod_list() IS NOT NULL, 'Kasir membaca COD cabangnya';
  ASSERT jsonb_typeof(public.shipment_claims(current_setting('t.r1')::uuid)) IS NOT NULL, 'Kasir membaca klaim resi';
  ASSERT jsonb_typeof(public.kasir_pelanggan_cari('PT')) = 'array', 'pencarian pelanggan langganan';
END $$;
DO $$ DECLARE d jsonb; k text; BEGIN
  d := public.kasir_dashboard();
  FOREACH k IN ARRAY ARRAY['cabang','hariIni','belumTutup','perluTimbang','sjMenunggu','jemputBaru','jemputTerlewat'] LOOP ASSERT d ? k, 'beranda kasir memuat ' || k; END LOOP;
  ASSERT (d->'perluTimbang') IS NOT NULL, 'perlu timbang ada';
END $$;

-- ---------- 109: tempo bebas dan tanggal resi manual ----------
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT tempo_days FROM public.pks_billing WHERE shipment_id = current_setting('t.pks2')::uuid) = 30, 'tempo mitra 30 hari terpakai';
END $$;
SELECT set_config('t.d0', (SELECT due_date::text FROM public.pks_billing WHERE shipment_id = current_setting('t.pks2')::uuid), false);
SELECT t.as_user(current_setting('t.fp')::uuid);
SELECT t.fails($$select public.pks_set_tempo(current_setting('t.pks2')::uuid, 400)$$, '0 sampai 365');
DO $$ DECLARE r jsonb; d0 date := current_setting('t.d0')::date; BEGIN
  r := public.pks_set_tempo(current_setting('t.pks2')::uuid, 45);
  ASSERT (r->>'tempoDays')::int = 45 AND (r->>'dueDate')::date = d0 + 15, 'jatuh tempo bergeser sesuai hari baru';
  ASSERT (public.pks_antrean()->'siap'->0->>'tempoDays')::int = 45, 'antrean memuat tempoDays';
END $$;
SELECT t.as_user(current_setting('t.kj')::uuid);
SELECT t.fails($$select public.pks_set_tempo(current_setting('t.pks2')::uuid, 10)$$, 'izin');
-- Kasir: tanggal resi manual
DO $$ DECLARE r jsonb; BEGIN
  r := public.resi_set_tanggal(current_setting('t.pks2')::uuid, ((now() AT TIME ZONE 'Asia/Makassar')::date - 3));
  ASSERT (r->>'ok')::boolean, 'tanggal resi diubah';
END $$;
SELECT t.fails($$select public.resi_set_tanggal(current_setting('t.pks2')::uuid, ((now() AT TIME ZONE 'Asia/Makassar')::date + 1))$$, 'masa depan');
SELECT t.fails($$select public.resi_set_tanggal(current_setting('t.pks2')::uuid, ((now() AT TIME ZONE 'Asia/Makassar')::date - 400))$$, '365');
SELECT t.as_user(current_setting('t.fp')::uuid);
SELECT t.fails($$select public.resi_set_tanggal(current_setting('t.pks2')::uuid, ((now() AT TIME ZONE 'Asia/Makassar')::date - 1))$$, 'izin');
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT (created_at AT TIME ZONE 'Asia/Makassar')::date FROM public.shipments WHERE id = current_setting('t.pks2')::uuid) = (now() AT TIME ZONE 'Asia/Makassar')::date - 3, 'created_at mengikuti tanggal manual';
  ASSERT (SELECT extra->>'tanggalManual' FROM public.shipments WHERE id = current_setting('t.pks2')::uuid) = 'true', 'tanda tanggal manual tersimpan';
END $$;
RESET ROLE;
SELECT 'kasir_keuangan OK' AS hasil;
RESET ROLE;
ALTER TABLE public.shipments ENABLE TRIGGER trg_tolak_cod;

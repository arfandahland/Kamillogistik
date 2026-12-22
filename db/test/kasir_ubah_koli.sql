\set ON_ERROR_STOP on
-- 200: Kasir menambah/mengurangi koli dengan catatan.
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim UK','0811','Penerima UK','0822','Makassar',3,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.uk', a->>'id', false);
END $$;
SELECT t.fails($$select public.shipment_koli_ubah(current_setting('t.uk')::uuid, 5, '')$$, 'catatan');
SELECT t.fails($$select public.shipment_koli_ubah(current_setting('t.uk')::uuid, 3, 'salah hitung')$$, 'tidak berubah');
SELECT t.fails($$select public.shipment_koli_ubah(current_setting('t.uk')::uuid, 0, 'salah hitung')$$, '1 sampai 1000');
DO $$ BEGIN PERFORM set_config('t.r', public.shipment_koli_ubah(current_setting('t.uk')::uuid, 5, 'Label tercetak kurang dua')::text, false); END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM shipment_items WHERE shipment_id = current_setting('t.uk')::uuid) = 5, '5 koli';
  ASSERT (SELECT count(DISTINCT barcode) FROM shipment_items WHERE shipment_id = current_setting('t.uk')::uuid) = 5, 'barcode unik';
  ASSERT EXISTS (SELECT 1 FROM shipment_items WHERE shipment_id = current_setting('t.uk')::uuid AND barcode LIKE '%-05'), 'koli 05 ada';
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ BEGIN PERFORM public.shipment_koli_ubah(current_setting('t.uk')::uuid, 2, 'Kelebihan cetak tiga'); END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM shipment_items WHERE shipment_id = current_setting('t.uk')::uuid) = 2, '2 koli';
  ASSERT NOT EXISTS (SELECT 1 FROM shipment_items WHERE shipment_id = current_setting('t.uk')::uuid AND barcode LIKE '%-03'), 'koli 03 dihapus';
  ASSERT (SELECT count(*) FROM shipment_revisions WHERE shipment_id = current_setting('t.uk')::uuid AND changes ? 'koli') = 2, 'riwayat 2 kali';
END $$;
-- Setelah masuk manifest: ditolak
UPDATE shipments SET status = 'LOADED' WHERE id = current_setting('t.uk')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.shipment_koli_ubah(current_setting('t.uk')::uuid, 4, 'tambah lagi dong')$$, 'sebelum resi ditimbang');
SELECT t.as_user('00000000-0000-0000-0000-00000000000b');
SELECT t.fails($$select public.shipment_koli_ubah(current_setting('t.uk')::uuid, 4, 'bukan kasir')$$, 'izin');
RESET ROLE;
SELECT 'KASIR UBAH KOLI LOLOS' AS hasil;

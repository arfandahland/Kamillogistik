\set ON_ERROR_STOP on
-- 221: kendaraan dan alat berat ditagih per unit tanpa timbang dan ukuran.
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim Unit','0811','Penerima Unit','0822','Makassar',3,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.un', a->>'id', false);
END $$;
SELECT t.fails($$select public.resi_set_tagihan_unit(current_setting('t.un')::uuid, 5000000)$$, 'Terima barang');
RESET ROLE;
UPDATE shipments SET status = 'AT_ORIGIN_HUB' WHERE id = current_setting('t.un')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.resi_set_tagihan_unit(current_setting('t.un')::uuid, 0)$$, 'harga per unit');
DO $$ DECLARE r jsonb; BEGIN
  r := public.resi_set_tagihan_unit(current_setting('t.un')::uuid, 5000000, '[{"label":"Biaya muat","amount":250000}]'::jsonb, false);
  ASSERT (r->>'total')::bigint = 3 * 5000000 + 250000, 'total = 3 unit x harga + biaya lain: ' || r::text;
  ASSERT (r->>'qty')::int = 3, 'jumlah unit = jumlah barang';
END $$;
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT status FROM shipments WHERE id = current_setting('t.un')::uuid) = 'SORTED_INVOICED', 'maju ke sudah diproses tanpa timbang';
  ASSERT (SELECT count(*) FROM shipment_items WHERE shipment_id = current_setting('t.un')::uuid AND weight_kg IS NULL) = 0, 'tidak ada barang menunggu timbang';
  ASSERT (SELECT (extra->'tagihanKasir'->>'ongkos')::bigint FROM shipments WHERE id = current_setting('t.un')::uuid) = 15000000, 'ongkos tersimpan untuk halaman serah terima';
  ASSERT (SELECT extra->>'jenisBarang' FROM shipments WHERE id = current_setting('t.un')::uuid) = 'UNIT', 'ditandai jenis unit';
END $$;
-- Finance menerbitkan invoice per unit
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
DO $$ BEGIN PERFORM set_config('t.finu', (public.owner_create_staff('fin.unit@uji.id','Finance Unit','FINANCE',NULL,'Sandi1234'))->>'userId', false); END $$;
SELECT t.as_user(current_setting('t.finu')::uuid);
DO $$ DECLARE r jsonb; BEGIN
  r := public.invoice_issue(current_setting('t.un')::uuid, 'UNIT', 1, 5000000, '[{"label":"Biaya muat","amount":250000}]'::jsonb);
  ASSERT (r->>'total')::bigint = 15250000, 'invoice per unit = 3 x 5.000.000 + 250.000, dapat ' || r::text;
END $$;
RESET ROLE;
SELECT 'TAGIHAN UNIT LOLOS' AS hasil;

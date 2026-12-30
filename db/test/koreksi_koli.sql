\set ON_ERROR_STOP on
-- 257: koreksi jumlah koli setelah resi masuk manifest dan berlayar (ajukan Kasir, setujui Kepala Gudang tujuan, Finance bila sudah dibayar).
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim KK','0811','Penerima KK','0822','Makassar',5,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.kk', a->>'id', false); PERFORM set_config('t.kkr', a->>'resiNo', false);
END $$;
-- Sebelum masuk manifest: pakai fitur biasa.
SELECT t.fails($$select public.koli_koreksi_ajukan(current_setting('t.kk')::uuid, 4, 'salah ketik jumlah koli', 'data:image/jpeg;base64,QUJD')$$, 'Tambah / kurangi');
RESET ROLE;
UPDATE shipments SET status='SORTED_INVOICED', origin_qc_status='LOLOS', mode='LAUT' WHERE id = current_setting('t.kk')::uuid;
UPDATE shipment_items SET weight_kg = 10 WHERE shipment_id = current_setting('t.kk')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT set_config('t.km', (public.manifest_create('MKS','LAUT'))->>'id', false);
SELECT public.manifest_add(current_setting('t.km')::uuid, current_setting('t.kkr'));
RESET ROLE;
UPDATE shipments SET status = 'IN_TRANSIT_SEA' WHERE id = current_setting('t.kk')::uuid;
UPDATE manifests SET status = 'SEALED' WHERE id = current_setting('t.km')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.koli_koreksi_ajukan(current_setting('t.kk')::uuid, 4, 'salah', 'data:image/jpeg;base64,QUJD')$$, 'minimal 10');
SELECT t.fails($$select public.koli_koreksi_ajukan(current_setting('t.kk')::uuid, 4, 'salah ketik jumlah koli', '')$$, 'foto bukti');
SELECT t.fails($$select public.koli_koreksi_ajukan(current_setting('t.kk')::uuid, 5, 'salah ketik jumlah koli', 'data:image/jpeg;base64,QUJD')$$, 'tidak berubah');
SELECT set_config('t.k1', public.koli_koreksi_ajukan(current_setting('t.kk')::uuid, 4, 'salah ketik jumlah koli', 'data:image/jpeg;base64,QUJD')->>'id', false);
SELECT t.fails($$select public.koli_koreksi_ajukan(current_setting('t.kk')::uuid, 3, 'salah ketik lagi nih', 'data:image/jpeg;base64,QUJD')$$, 'menunggu');
-- Kasir tidak boleh memutuskan sendiri.
SELECT t.fails($$select public.koli_koreksi_putuskan(current_setting('t.k1')::uuid, true, 'saya setujui')$$, 'izin');
RESET ROLE;
-- Kepala Gudang tujuan menyetujui (akun dicari menurut cabang tujuan).
SELECT set_config('t.hm', (SELECT e.user_id::text FROM employee_profiles e JOIN users u ON u.id = e.user_id
  WHERE e.role = 'HUB_MANAGER' AND u.status = 'ACTIVE' AND e.branch_id = (SELECT dest_id FROM shipments WHERE id = current_setting('t.kk')::uuid) LIMIT 1), false);
DO $$ BEGIN ASSERT coalesce(current_setting('t.hm'), '') <> '', 'ada Kepala Gudang tujuan'; END $$;
SELECT t.as_user(current_setting('t.hm')::uuid);
SELECT t.fails($$select public.koli_koreksi_putuskan(current_setting('t.k1')::uuid, true, '')$$, 'catatan');
SELECT public.koli_koreksi_putuskan(current_setting('t.k1')::uuid, true, 'Dihitung fisik 4 koli');
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM shipment_items WHERE shipment_id = current_setting('t.kk')::uuid) = 4, '4 koli';
  ASSERT (SELECT count(*) FROM manifest_items WHERE manifest_id = current_setting('t.km')::uuid) = 4, 'manifest 4 koli';
  ASSERT (SELECT round(sum(weight_kg)) FROM shipment_items WHERE shipment_id = current_setting('t.kk')::uuid) = 50, 'berat total tetap';
  ASSERT (SELECT barcode_dihapus[1] LIKE '%-05' FROM koli_koreksi WHERE id = current_setting('t.k1')::uuid), 'koli 05 dicatat';
  ASSERT (SELECT count(*) FROM shipment_revisions WHERE shipment_id = current_setting('t.kk')::uuid AND changes ? 'koli') = 1, 'riwayat';
END $$;
-- Sudah dibongkar kurang satu dan sudah dibayar: Kepala Gudang memeriksa, lalu Finance memutuskan.
UPDATE manifests SET status = 'UNLOADED' WHERE id = current_setting('t.km')::uuid;
UPDATE shipments SET status = 'ARRIVED_DEST_PORT' WHERE id = current_setting('t.kk')::uuid;
UPDATE manifest_items SET unload_scanned_at = now() WHERE manifest_id = current_setting('t.km')::uuid
  AND shipment_item_id IN (SELECT id FROM shipment_items WHERE shipment_id = current_setting('t.kk')::uuid ORDER BY barcode LIMIT 3);
INSERT INTO discrepancy_cases(manifest_id, expected, found) VALUES (current_setting('t.km')::uuid, 4, 3);
INSERT INTO invoices(invoice_no, shipment_id, calc_snapshot, total, status) VALUES ('INV-UJI-KK', current_setting('t.kk')::uuid, '{"basis":"KG"}', 1000, 'PAID');
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT set_config('t.k2', public.koli_koreksi_ajukan(current_setting('t.kk')::uuid, 3, 'ternyata fisik hanya tiga', 'data:image/jpeg;base64,QUJD')->>'id', false);
RESET ROLE;
SELECT t.as_user(current_setting('t.hm')::uuid);
DO $$ BEGIN ASSERT public.koli_koreksi_putuskan(current_setting('t.k2')::uuid, true, 'Fisik 3 koli')->>'status' = 'MENUNGGU_FINANCE', 'ke Finance'; END $$;
SELECT t.fails($$select public.koli_koreksi_putuskan(current_setting('t.k2')::uuid, true, 'sekali lagi')$$, 'Kepala Gudang tujuan');
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT count(*) FROM shipment_items WHERE shipment_id = current_setting('t.kk')::uuid) = 4, 'belum berubah sebelum Finance'; END $$;
SELECT set_config('t.fin', (SELECT e.user_id::text FROM employee_profiles e JOIN users u ON u.id = e.user_id WHERE e.role = 'FINANCE' AND u.status = 'ACTIVE' LIMIT 1), false);
DO $$ BEGIN ASSERT coalesce(current_setting('t.fin'), '') <> '', 'ada Finance'; END $$;
SELECT t.as_user(current_setting('t.fin')::uuid);
SELECT public.koli_koreksi_putuskan(current_setting('t.k2')::uuid, true, 'Tagihan per kg, tidak berubah');
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM shipment_items WHERE shipment_id = current_setting('t.kk')::uuid) = 3, '3 koli';
  ASSERT (SELECT status::text = 'AT_DEST_HUB' FROM shipments WHERE id = current_setting('t.kk')::uuid), 'resi lanjut ke gudang tujuan';
  ASSERT (SELECT status = 'RESOLVED' FROM discrepancy_cases WHERE manifest_id = current_setting('t.km')::uuid), 'kasus selisih tertutup';
END $$;
-- Tambah koli yang kurang dicatat, lalu tolak satu pengajuan.
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT set_config('t.k3', public.koli_koreksi_ajukan(current_setting('t.kk')::uuid, 6, 'fisik ternyata enam koli', 'data:image/jpeg;base64,QUJD')->>'id', false);
RESET ROLE;
SELECT t.as_user(current_setting('t.hm')::uuid);
SELECT public.koli_koreksi_putuskan(current_setting('t.k3')::uuid, false, 'Fisik tetap tiga');
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT set_config('t.k4', public.koli_koreksi_ajukan(current_setting('t.kk')::uuid, 5, 'fisik ternyata lima koli', 'data:image/jpeg;base64,QUJD')->>'id', false);
RESET ROLE;
SELECT t.as_user(current_setting('t.hm')::uuid);
SELECT public.koli_koreksi_putuskan(current_setting('t.k4')::uuid, true, 'Fisik 5 koli');
RESET ROLE;
SELECT t.as_user(current_setting('t.fin')::uuid);
SELECT public.koli_koreksi_putuskan(current_setting('t.k4')::uuid, true, 'Aman');
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM shipment_items WHERE shipment_id = current_setting('t.kk')::uuid) = 5, '5 koli';
  ASSERT (SELECT count(*) FROM manifest_items WHERE manifest_id = current_setting('t.km')::uuid AND unload_scanned_at IS NOT NULL) = 5, 'koli tambahan ikut tercatat tiba';
END $$;
SELECT 'KOREKSI KOLI LOLOS' AS hasil;

\set ON_ERROR_STOP on
-- 218: Kasir gerai tanpa Kepala Gudang menimbang sendiri; bila ada Kepala Gudang aktif di cabangnya, Kasir ditolak.
RESET ROLE;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE a jsonb; BEGIN
  a := public.create_shipment('jakarta-makassar-port-to-door-kg','Pengirim Timbang','0811','Penerima Timbang','0822','Makassar',2,NULL,NULL,'DROPOFF');
  PERFORM set_config('t.gt', a->>'id', false);
  PERFORM set_config('t.gtb', (a->>'resiNo') || '-01', false);
    ASSERT NOT public.gerai_timbang_sendiri(), 'JKT punya Kepala Gudang aktif, Kasir tidak menimbang sendiri';
END $$;
RESET ROLE;
UPDATE public.shipments SET status = 'AT_ORIGIN_HUB' WHERE id = current_setting('t.gt')::uuid;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
SELECT t.fails($$select public.measure_item(current_setting('t.gtb'), 5, 10, 10, 10)$$, 'punya Kepala Gudang');
SELECT t.fails($$select public.timbang_antrean()$$, 'punya Kepala Gudang');
RESET ROLE;
UPDATE public.users SET status = 'INACTIVE' WHERE id IN (SELECT e.user_id FROM public.employee_profiles e WHERE e.role IN ('HUB_MANAGER','WAREHOUSE') AND e.branch_id = (SELECT id FROM public.branches_partners WHERE code='JKT'));
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE r jsonb; BEGIN
  ASSERT public.gerai_timbang_sendiri(), 'tanpa Kepala Gudang aktif, Kasir menimbang sendiri';
  ASSERT jsonb_array_length(public.timbang_antrean()) >= 1, 'antrean timbang muncul';
  r := public.item_for_weighing(current_setting('t.gtb'));
  ASSERT (r->>'bisa')::boolean, 'resi siap ditimbang: ' || r::text;
  PERFORM public.measure_item(current_setting('t.gtb'), 5, 10, 10, 10);
  ASSERT (public.item_for_weighing(current_setting('t.gtb'))->>'weightKg')::numeric = 5, 'berat tercatat';
END $$;
RESET ROLE;
UPDATE public.users SET status = 'ACTIVE' WHERE id IN (SELECT e.user_id FROM public.employee_profiles e WHERE e.role IN ('HUB_MANAGER','WAREHOUSE') AND e.branch_id = (SELECT id FROM public.branches_partners WHERE code='JKT'));
SELECT 'GERAI TIMBANG SENDIRI LOLOS' AS hasil;

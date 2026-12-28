\set ON_ERROR_STOP on
-- 244: prospek dengan sumber dan hubungan ke resi pertama.
RESET ROLE;
SELECT set_config('t.b244', (SELECT id::text FROM branches_partners WHERE code='SUB'), false);
SELECT t.as_user('00000000-0000-0000-0000-000000000001');
SELECT set_config('t.mk244', (public.owner_create_staff('mk.244@uji.id','Marketing 244','MARKETING',current_setting('t.b244')::uuid,'Sandi1234'))->>'userId', false);
RESET ROLE;
SELECT set_config('t.s244', (SELECT id::text FROM shipments WHERE status <> 'CANCELLED' ORDER BY created_at DESC LIMIT 1), false);
UPDATE shipments SET marketing_user_id = current_setting('t.mk244')::uuid, sender_phone = '0812-3000-244' WHERE id = current_setting('t.s244')::uuid;
SELECT t.as_user(current_setting('t.mk244')::uuid);
SELECT set_config('t.p1', public.prospek_simpan(NULL,'Toko Uji','+62 812 3000 244',NULL,'BARU',NULL,'INSTAGRAM','Makassar')->>'id', false);
SELECT set_config('t.p2', public.prospek_simpan(NULL,'Toko Dua',NULL,NULL,'BARU',NULL)->>'id', false);
SELECT t.fails($$select public.prospek_simpan(NULL,'X Y',NULL,NULL,'BARU',NULL,'KORAN',NULL)$$, 'Sumber');
SELECT t.fails(format('select public.prospek_hubungkan(%L, %L)', current_setting('t.p2'), 'TIDAK-ADA'), 'tidak ditemukan');
DO $$ DECLARE a jsonb; no text; BEGIN
  SELECT e INTO a FROM jsonb_array_elements(public.prospek_list()) e WHERE e->>'id' = current_setting('t.p1');
  ASSERT a->>'resiNo' IS NOT NULL AND a->>'sumber' = 'INSTAGRAM', 'cocok otomatis lewat nomor HP: ' || a::text;
  no := a->>'resiNo';
  PERFORM public.prospek_hubungkan(current_setting('t.p2')::uuid, lower(no));
  SELECT e INTO a FROM jsonb_array_elements(public.prospek_list()) e WHERE e->>'id' = current_setting('t.p2');
  ASSERT a->>'status' = 'DEAL' AND a->>'resiNo' = no, 'hubungkan manual: ' || a::text;
END $$;
RESET ROLE;
UPDATE shipments SET marketing_user_id = NULL WHERE id = current_setting('t.s244')::uuid;
SELECT 'MARKETING PROSPEK LOLOS' AS hasil;

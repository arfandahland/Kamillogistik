\set ON_ERROR_STOP on
-- 197: menu Kapal (kapal_ringkas): jadwal + manifest terikat, dan manifest laut tanpa kapal.
RESET ROLE;
DO $$ DECLARE sid uuid; BEGIN
  INSERT INTO sailing_schedules(vessel_name, voyage_no, origin_id, dest_id, etd, status)
  VALUES ('KM UJI KAPAL','V-01',(SELECT id FROM branches_partners WHERE code='JKT'),(SELECT id FROM branches_partners WHERE code='MKS'), now()+interval '3 days','OPEN') RETURNING id INTO sid;
  INSERT INTO manifests(origin_id, dest_id, status, mode, sj_tujuan, code, schedule_id)
  VALUES ((SELECT id FROM branches_partners WHERE code='JKT'),(SELECT id FROM branches_partners WHERE code='MKS'),'SEALED','LAUT','KONTAINER','MNF-KAPAL-1', sid);
  INSERT INTO manifests(origin_id, dest_id, status, mode, sj_tujuan, code)
  VALUES ((SELECT id FROM branches_partners WHERE code='JKT'),(SELECT id FROM branches_partners WHERE code='MKS'),'OPEN','LAUT','KONTAINER','MNF-KAPAL-2');
END $$;
SELECT t.as_user('00000000-0000-0000-0000-000000000002');
DO $$ DECLARE r jsonb; BEGIN
  r := public.kapal_ringkas('AKTIF');
  ASSERT r::text LIKE '%KM UJI KAPAL%', 'Kasir melihat kapal cabangnya: ' || r::text;
  ASSERT r::text LIKE '%MNF-KAPAL-1%', 'manifest terikat tampil di kapal';
  ASSERT (r->'tanpaKapal')::text LIKE '%MNF-KAPAL-2%', 'manifest laut tanpa kapal tampil';
  ASSERT (r->'tanpaKapal')::text NOT LIKE '%MNF-KAPAL-1%', 'manifest terikat tidak masuk daftar tanpa kapal';
END $$;
RESET ROLE;

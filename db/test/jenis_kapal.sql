-- Jenis kapal dari resi: helper, saringan _clean_extra, manifest_add menolak jenis berbeda.
DO $$ DECLARE e jsonb; BEGIN
  e := public._clean_extra('{"extra":{"jenisKapal":"CURAH","caraBayar":"TRANSFER"}}'::jsonb);
  ASSERT e->>'jenisKapal' = 'CURAH', 'jenisKapal CURAH harus tersimpan: ' || e::text;
  e := public._clean_extra('{"extra":{"jenisKapal":"ABC"}}'::jsonb);
  ASSERT NOT (e ? 'jenisKapal'), 'jenisKapal tidak dikenal dibuang';
  ASSERT (SELECT pg_get_functiondef('public.manifest_add'::regproc)) LIKE '%resi_jenis_kapal%', 'manifest_add memeriksa jenis kapal';
  ASSERT (SELECT pg_get_functiondef('public.manifest_otomatis'::regproc)) LIKE '%resi_jenis_kapal%', 'manifest_otomatis memisah jenis kapal';
  ASSERT (SELECT pg_get_functiondef('public.manifest_candidates'::regproc)) LIKE '%resi_jenis_kapal%', 'calon manifest disaring jenis kapal';
END $$;

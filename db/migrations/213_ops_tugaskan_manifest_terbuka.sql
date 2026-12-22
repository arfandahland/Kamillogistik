-- 213 (laporan pemilik, 22 Des 2026): Kepala Operasional Jakarta tidak bisa memberi tugas ke driver karena papan dan penugasan
-- hanya menerima manifest yang sudah disegel. Padahal driver naik ke mobil dan memindai barang saat memuat. Sekarang manifest
-- yang masih terbuka (OPEN) juga bisa ditugaskan dan driver melihatnya di daftarnya.
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan di % : %', n, left(a, 70); END IF;
  EXECUTE replace(d, a, b);
END $$;
SELECT pg_temp._ganti('ops_driver_papan', $$m.type = 'MASTER' AND m.status IN ('SEALED','IN_TRANSIT')$$, $$m.type = 'MASTER' AND m.status IN ('OPEN','SEALED','IN_TRANSIT')$$);
SELECT pg_temp._ganti('ops_tugaskan_driver', $$IF m.status NOT IN ('SEALED','IN_TRANSIT') THEN RAISE EXCEPTION 'Hanya manifest yang sudah disegel atau sedang berjalan yang bisa ditugaskan.'; END IF;$$, $$IF m.status NOT IN ('OPEN','SEALED','IN_TRANSIT') THEN RAISE EXCEPTION 'Hanya manifest yang masih terbuka, sudah disegel, atau sedang berjalan yang bisa ditugaskan.'; END IF;$$);
SELECT pg_temp._ganti('driver_manifest_saya', $$WHERE m.driver_user_id = auth.uid() AND m.status IN ('SEALED','IN_TRANSIT')$$, $$WHERE m.driver_user_id = auth.uid() AND m.status IN ('OPEN','SEALED','IN_TRANSIT')$$);

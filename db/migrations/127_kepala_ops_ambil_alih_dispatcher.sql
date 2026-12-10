-- Arahan pemilik (10 Des 2026): peran Dispatcher ditiadakan. Armada dan penugasan jemput
-- dipegang Kepala Operasional. Alur manifest (segel, serah ke sopir, berangkat) tidak berubah.
-- Akun Dispatcher yang sudah ada tidak diubah otomatis; Super Admin memindahkannya secara sadar.

CREATE OR REPLACE FUNCTION pg_temp.ganti_peran(p_name text, p_dari text, p_ke text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; o oid; d text;
BEGIN
  SELECT count(*), min(p.oid) INTO n, o FROM pg_proc p WHERE p.proname = p_name AND p.pronamespace = 'public'::regnamespace;
  IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % ditemukan % kali (harus 1).', p_name, n; END IF;
  d := pg_get_functiondef(o);
  IF position(p_dari IN d) = 0 THEN
    IF position(p_ke IN d) > 0 THEN RETURN; END IF;
    RAISE EXCEPTION 'Pola tidak ditemukan di %: %', p_name, p_dari;
  END IF;
  EXECUTE replace(d, p_dari, p_ke);
END $$;

SELECT pg_temp.ganti_peran('staff_pickups', ',''CS_SALES'',''DISPATCHER'']', ',''CS_SALES'',''KEPALA_OPS'']');
SELECT pg_temp.ganti_peran('staff_pickup_events', ',''CS_SALES'',''DISPATCHER'']', ',''CS_SALES'',''KEPALA_OPS'']');
SELECT pg_temp.ganti_peran('staff_fleet', ',''MITRA_POS'',''DISPATCHER'']', ',''MITRA_POS'',''KEPALA_OPS'']');
SELECT pg_temp.ganti_peran('staff_pickup_assign', ',''MITRA_POS'',''DISPATCHER'']', ',''MITRA_POS'',''KEPALA_OPS'']');
SELECT pg_temp.ganti_peran('staff_pickup_unassign', ',''MITRA_POS'',''DISPATCHER'']', ',''MITRA_POS'',''KEPALA_OPS'']');

-- Akun baru dengan peran Dispatcher tidak lagi bisa dibuat atau dipindahkan ke peran itu.
DO $$
DECLARE f text; o oid; d text;
BEGIN
  FOREACH f IN ARRAY ARRAY['owner_create_staff','owner_update_staff'] LOOP
    SELECT p.oid INTO o FROM pg_proc p WHERE p.proname = f AND p.pronamespace = 'public'::regnamespace;
    d := pg_get_functiondef(o);
    IF position(',''DISPATCHER''' IN d) > 0 THEN EXECUTE replace(d, ',''DISPATCHER''', ''); END IF;
  END LOOP;
END $$;

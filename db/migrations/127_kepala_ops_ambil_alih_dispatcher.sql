-- Arahan pemilik (10 Des 2026): peran Dispatcher ditiadakan. Armada dan penugasan jemput
-- dipegang Kepala Operasional. Alur manifest (segel, serah ke sopir, berangkat) tidak berubah.
-- Akun Dispatcher yang sudah ada tidak diubah otomatis; Super Admin memindahkannya secara sadar.

-- Di setiap fungsi penugasan jemput/armada: bila KEPALA_OPS sudah ada, cukup buang DISPATCHER;
-- bila belum, DISPATCHER diganti KEPALA_OPS. Aman dijalankan di basis data dengan riwayat berbeda.
DO $$
DECLARE f text; o oid; n int; d text;
BEGIN
  FOREACH f IN ARRAY ARRAY['staff_pickups','staff_pickup_events','staff_pickup_set','staff_fleet','staff_pickup_assign','staff_pickup_unassign'] LOOP
    SELECT count(*), min(p.oid) INTO n, o FROM pg_proc p WHERE p.proname = f AND p.pronamespace = 'public'::regnamespace;
    IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % ditemukan % kali (harus 1).', f, n; END IF;
    d := pg_get_functiondef(o);
    IF position('''DISPATCHER''' IN d) = 0 THEN CONTINUE; END IF;
    IF position('''KEPALA_OPS''' IN d) > 0 THEN
      d := replace(replace(d, ',''DISPATCHER''', ''), '''DISPATCHER'',', '');
    ELSE
      d := replace(d, '''DISPATCHER''', '''KEPALA_OPS''');
    END IF;
    EXECUTE d;
  END LOOP;
END $$;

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

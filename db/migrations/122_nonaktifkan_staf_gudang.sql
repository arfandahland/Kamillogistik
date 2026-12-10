-- 122: Staf Gudang dihentikan. Staf gudang cukup melapor ke Kepala gudang (HUB_MANAGER),
-- yang mengisi berat/volume rinci; data itu otomatis terlihat Kasir cabang pengirim.
-- Akun WAREHOUSE lama hanya dinonaktifkan (tidak dihapus, peran tidak diubah).
-- Nilai peran WAREHOUSE sengaja dibiarkan di CHECK dan fungsi lama (aman, tak terpakai).
DO $$
DECLARE r record; n int := 0;
BEGIN
  FOR r IN
    SELECT u.id FROM public.users u
    JOIN public.employee_profiles e ON e.user_id = u.id
    WHERE e.role = 'WAREHOUSE' AND u.status <> 'INACTIVE'
  LOOP
    UPDATE public.users SET status = 'INACTIVE' WHERE id = r.id;
    UPDATE auth.users SET banned_until = 'infinity'::timestamptz WHERE id = r.id;
    n := n + 1;
  END LOOP;
  RAISE NOTICE 'Staf Gudang dinonaktifkan: % akun', n;
END $$;

-- Peran Dispatcher dihapus sepenuhnya (tugasnya sudah dipegang Kepala Operasional, migrasi 127).
-- Tidak ada akun berperan DISPATCHER di produksi; undangan yang tersisa dibuang, lalu nilai dicabut dari CHECK.
-- Akun Dispatcher (6 akun, belum pernah login, tanpa catatan aktivitas) dihapus atas permintaan pemilik.
DO $$
DECLARE ids uuid[];
BEGIN
  SELECT coalesce(array_agg(user_id), '{}') INTO ids FROM public.employee_profiles WHERE role = 'DISPATCHER';
  DELETE FROM public.hr_employees WHERE user_id = ANY (ids);
  DELETE FROM public.employee_profiles WHERE role = 'DISPATCHER';
  DELETE FROM auth.users WHERE id = ANY (ids);
END $$;
DELETE FROM public.staff_invites WHERE role = 'DISPATCHER';
ALTER TABLE public.employee_profiles DROP CONSTRAINT IF EXISTS employee_profiles_role_chk;
ALTER TABLE public.employee_profiles ADD CONSTRAINT employee_profiles_role_chk CHECK (role = ANY (ARRAY['SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DRIVER','WAREHOUSE','CONTAINER_DRIVER','HRD','KONTEN','FINANCE','FINANCE_CABANG','KEPALA_CABANG','CS_SALES','MV','MV_MASTER','DEPO','MARKETING','KEPALA_OPS']));
ALTER TABLE public.staff_invites DROP CONSTRAINT IF EXISTS staff_invites_role_chk;
ALTER TABLE public.staff_invites ADD CONSTRAINT staff_invites_role_chk CHECK (role = ANY (ARRAY['SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DRIVER','WAREHOUSE','CONTAINER_DRIVER','HRD','KONTEN','FINANCE','FINANCE_CABANG','KEPALA_CABANG','CS_SALES','MV','MV_MASTER','DEPO','MARKETING','KEPALA_OPS']));

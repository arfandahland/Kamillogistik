\set ON_ERROR_STOP on
-- 122: akun Staf Gudang lama dinonaktifkan, peran tetap, tidak ada yang dihapus.
RESET ROLE;
INSERT INTO auth.users(id, email) VALUES ('00000000-0000-0000-0000-0000000000b1','sg-lama@uji.id');
INSERT INTO public.users(id,email,full_name) VALUES ('00000000-0000-0000-0000-0000000000b1','sg-lama@uji.id','SG Lama');
INSERT INTO public.employee_profiles(user_id,branch_id,role) VALUES ('00000000-0000-0000-0000-0000000000b1',(select id from public.branches_partners where code='JKT'),'WAREHOUSE');
\i migrations/122_nonaktifkan_staf_gudang.sql
DO $$ BEGIN
  ASSERT (SELECT status FROM public.users WHERE id='00000000-0000-0000-0000-0000000000b1')='INACTIVE', 'Staf Gudang lama nonaktif';
  ASSERT (SELECT role FROM public.employee_profiles WHERE user_id='00000000-0000-0000-0000-0000000000b1')='WAREHOUSE', 'peran tidak diubah';
  ASSERT NOT EXISTS (SELECT 1 FROM public.users u JOIN public.employee_profiles e ON e.user_id=u.id WHERE e.role='HUB_MANAGER' AND u.status='INACTIVE'), 'Kepala gudang tidak tersentuh';
END $$;
DELETE FROM public.hr_employees WHERE user_id='00000000-0000-0000-0000-0000000000b1';
DELETE FROM public.employee_profiles WHERE user_id='00000000-0000-0000-0000-0000000000b1';
DELETE FROM public.users WHERE id='00000000-0000-0000-0000-0000000000b1';
DELETE FROM auth.users WHERE id='00000000-0000-0000-0000-0000000000b1';

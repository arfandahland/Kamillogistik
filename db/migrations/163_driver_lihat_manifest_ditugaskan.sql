-- Driver yang ditugaskan Kepala Operasional (manifests.driver_user_id) boleh membuka manifest itu.
-- Sebelumnya hanya pemegang (holder) atau penerima serah terima yang lolos, sehingga Driver melihat
-- "Manifest tidak ditemukan atau bukan tugas Anda." saat membuka manifest yang baru ditugaskan.
CREATE OR REPLACE FUNCTION public.manifest_visible(p_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.manifests m WHERE m.id = p_id AND (
    public.my_role() IN ('SUPER_ADMIN','OWNER')
    OR (public.my_role() = 'MITRA_POS' AND m.origin_id = public.my_branch()) OR (public.my_role() = 'DEPO' AND (m.origin_id = public.my_branch() OR m.dest_id = public.my_branch())) OR (public.my_role() IN ('HUB_MANAGER','WAREHOUSE','KEPALA_OPS') AND (m.origin_id = public.my_branch() OR m.dest_id = public.my_branch()))
    OR public.my_role() = 'MV_MASTER' OR (public.my_role() = 'MV' AND (m.origin_id = public.my_branch() OR m.dest_id = public.my_branch()))
    OR (public.my_role() IN ('CONTAINER_DRIVER','DRIVER') AND (m.holder_user_id = auth.uid() OR m.pending_to_user = auth.uid() OR m.driver_user_id = auth.uid()))));
$$;
REVOKE ALL ON FUNCTION public.manifest_visible(uuid) FROM PUBLIC, anon, authenticated;

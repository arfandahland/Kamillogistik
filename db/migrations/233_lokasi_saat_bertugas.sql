-- 233: posisi dari aplikasi Android Driver hanya disimpan selama Driver punya tugas berjalan.
CREATE FUNCTION public.driver_lapor_lokasi(p_lat numeric, p_lng numeric, p_akurasi int DEFAULT NULL) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me uuid := auth.uid(); tugas boolean;
BEGIN
  PERFORM public.require_role(ARRAY['DRIVER','CONTAINER_DRIVER']);
  tugas := EXISTS (SELECT 1 FROM public.shipments WHERE (status = 'CREATED' AND pickup_driver_id = me) OR (status IN ('PICKED_UP','OUT_FOR_DELIVERY') AND current_holder_user_id = me))
    OR EXISTS (SELECT 1 FROM public.manifests WHERE (status IN ('SEALED','DEPARTED','ARRIVED') AND (holder_user_id = me OR driver_user_id = me))
                  OR (status = 'UNLOADED' AND driver_tujuan_id = me AND gudang_terima_at IS NULL));
  IF tugas THEN PERFORM public.driver_ping(p_lat, p_lng, p_akurasi); END IF;
  RETURN tugas;
END $$;
REVOKE ALL ON FUNCTION public.driver_lapor_lokasi(numeric, numeric, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.driver_lapor_lokasi(numeric, numeric, int) TO authenticated;

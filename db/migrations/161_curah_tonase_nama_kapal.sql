-- 161: PIC Curah mencatat tonase dan nama kapal pada manifest kapal curah (arahan pemilik, 14 Des 2026).
-- Disimpan di moda_detail (kunci kapalCurah dan tonase). manifest_get sudah mengembalikan modaDetail.
CREATE OR REPLACE FUNCTION public.manifest_curah_set(p_id uuid, p_kapal text, p_tonase numeric) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; kapal text := trim(coalesce(p_kapal, ''));
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Manifest tidak ditemukan.'; END IF;
  IF m.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Tonase dan nama kapal diisi PIC Curah di cabang asal manifest.' USING ERRCODE = '42501'; END IF;
  IF m.mode <> 'LAUT' OR m.sj_tujuan IS DISTINCT FROM 'CURAH' THEN RAISE EXCEPTION 'Hanya untuk manifest kapal curah.'; END IF;
  IF m.status NOT IN ('SEALED','IN_TRANSIT') THEN RAISE EXCEPTION 'Manifest belum siap atau sudah selesai.'; END IF;
  IF length(kapal) < 2 OR length(kapal) > 80 THEN RAISE EXCEPTION 'Isi nama kapal (2 sampai 80 huruf).'; END IF;
  IF p_tonase IS NULL OR p_tonase <= 0 OR p_tonase > 100000 THEN RAISE EXCEPTION 'Tonase harus lebih dari 0 dan masuk akal.'; END IF;
  UPDATE public.manifests SET moda_detail = coalesce(moda_detail, '{}'::jsonb) || jsonb_build_object('kapalCurah', kapal, 'tonase', trim(to_char(round(p_tonase, 3), 'FM999999990.999'), '.')) WHERE id = p_id;
  PERFORM public.log_audit('manifest_curah_set', 'manifests', p_id, NULL, jsonb_build_object('kapal', kapal, 'tonase', p_tonase));
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.manifest_curah_set(uuid, text, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_curah_set(uuid, text, numeric) TO authenticated;

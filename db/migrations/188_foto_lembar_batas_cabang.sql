-- 188: Foto lembar bertanda tangan (184) dibatasi per cabang. Sebelumnya Kepala Gudang cabang mana pun bisa menimpa foto resi lain,
--      dan delapan peran bisa membaca foto dan tanda tangan penerima bila tahu ID resinya.
--      Aturan: Super Admin, Owner, Finance pusat melihat semua; peran cabang hanya resi yang asal atau tujuannya cabang mereka.
--      Menulis: Super Admin; Kasir hanya resi asal cabangnya; Kepala Gudang resi asal atau tujuan cabangnya.
CREATE OR REPLACE FUNCTION public._lembar_akses(p_id uuid, p_tulis boolean) RETURNS void
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text := public.my_role(); b uuid := public.my_branch(); s public.shipments; ok boolean := false;
BEGIN
  SELECT * INTO s FROM public.shipments WHERE id = p_id;
  IF FOUND THEN
    IF r = 'SUPER_ADMIN' THEN ok := true;
    ELSIF p_tulis THEN
      ok := (r = 'MITRA_POS' AND s.origin_id IS NOT DISTINCT FROM b AND b IS NOT NULL)
         OR (r = 'HUB_MANAGER' AND b IS NOT NULL AND (s.origin_id = b OR s.dest_id = b));
    ELSE
      ok := r IN ('OWNER','FINANCE')
         OR (r IN ('MITRA_POS','HUB_MANAGER','FINANCE_CABANG','KEPALA_CABANG','CS_SALES') AND b IS NOT NULL AND (s.origin_id = b OR s.dest_id = b));
    END IF;
  END IF;
  IF NOT ok THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan milik cabang Anda.'; END IF;
END $$;
REVOKE ALL ON FUNCTION public._lembar_akses(uuid, boolean) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.pod_lembar_simpan(p_id uuid, p_foto text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; lama boolean;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','HUB_MANAGER','SUPER_ADMIN']);
  PERFORM public._lembar_akses(p_id, true);
  SELECT * INTO s FROM public.shipments WHERE id = p_id;
  IF p_foto IS NULL OR p_foto NOT LIKE 'data:image/jpeg;base64,%' THEN RAISE EXCEPTION 'Foto lembar tidak valid. Ambil ulang fotonya.'; END IF;
  IF length(p_foto) > 900000 THEN RAISE EXCEPTION 'Foto terlalu besar. Ambil ulang dengan jarak sedikit lebih jauh.'; END IF;
  SELECT (lembar_foto IS NOT NULL) INTO lama FROM public.proof_of_deliveries WHERE shipment_id = p_id;
  UPDATE public.proof_of_deliveries SET lembar_foto = p_foto, lembar_at = now(), lembar_oleh = auth.uid(), paper_signed = true WHERE shipment_id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Barang ini belum tercatat diterima. Foto lembar diunggah setelah bukti terima dicatat.'; END IF;
  PERFORM public.log_audit('pod_lembar_simpan', 'shipments', p_id, '{}'::jsonb, jsonb_build_object('resi', s.resi_no, 'menimpaFotoLama', coalesce(lama, false)));
  RETURN jsonb_build_object('ok', true);
END $$;

CREATE OR REPLACE FUNCTION public.pod_lembar_info(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r jsonb;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','HUB_MANAGER','SUPER_ADMIN','OWNER','FINANCE','FINANCE_CABANG','KEPALA_CABANG','CS_SALES']);
  PERFORM public._lembar_akses(p_id, false);
  SELECT jsonb_build_object('ada', p.lembar_foto IS NOT NULL, 'at', p.lembar_at) INTO r FROM public.proof_of_deliveries p WHERE p.shipment_id = p_id;
  RETURN coalesce(r, jsonb_build_object('ada', false, 'at', NULL));
END $$;

CREATE OR REPLACE FUNCTION public.pod_lembar_foto(p_id uuid) RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE f text;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','HUB_MANAGER','SUPER_ADMIN','OWNER','FINANCE','FINANCE_CABANG','KEPALA_CABANG','CS_SALES']);
  PERFORM public._lembar_akses(p_id, false);
  SELECT p.lembar_foto INTO f FROM public.proof_of_deliveries p WHERE p.shipment_id = p_id;
  RETURN f;
END $$;

REVOKE ALL ON FUNCTION public.pod_lembar_simpan(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pod_lembar_info(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pod_lembar_foto(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pod_lembar_simpan(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pod_lembar_info(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pod_lembar_foto(uuid) TO authenticated;

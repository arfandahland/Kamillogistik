-- Foto lembar Bukti Serah Terima / POD yang sudah ditandatangani penerima.
-- Disimpan sebagai gambar JPEG terkompresi (data URL) di proof_of_deliveries, sama seperti foto POD.
-- Hanya Kasir cabang asal, Kepala gudang, dan Super Admin yang boleh mengunggah. Gambar tidak pernah publik.
ALTER TABLE public.proof_of_deliveries
  ADD COLUMN IF NOT EXISTS lembar_foto text CHECK (lembar_foto IS NULL OR (lembar_foto LIKE 'data:image/jpeg;base64,%' AND length(lembar_foto) <= 900000)),
  ADD COLUMN IF NOT EXISTS lembar_at timestamptz,
  ADD COLUMN IF NOT EXISTS lembar_oleh uuid;

CREATE OR REPLACE FUNCTION public.pod_lembar_simpan(p_id uuid, p_foto text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','HUB_MANAGER','SUPER_ADMIN']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
  IF public.my_role() = 'MITRA_POS' AND s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Resi bukan dari cabang Anda.'; END IF;
  IF p_foto IS NULL OR p_foto NOT LIKE 'data:image/jpeg;base64,%' THEN RAISE EXCEPTION 'Foto lembar tidak valid. Ambil ulang fotonya.'; END IF;
  IF length(p_foto) > 900000 THEN RAISE EXCEPTION 'Foto terlalu besar. Ambil ulang dengan jarak sedikit lebih jauh.'; END IF;
  UPDATE public.proof_of_deliveries SET lembar_foto = p_foto, lembar_at = now(), lembar_oleh = auth.uid(), paper_signed = true WHERE shipment_id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Barang ini belum tercatat diterima. Foto lembar diunggah setelah bukti terima dicatat.'; END IF;
  PERFORM public.log_audit('pod_lembar_simpan', 'shipments', p_id, '{}'::jsonb, jsonb_build_object('resi', s.resi_no));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Ada atau tidaknya foto lembar (tanpa memuat gambarnya).
CREATE OR REPLACE FUNCTION public.pod_lembar_info(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r jsonb;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','HUB_MANAGER','SUPER_ADMIN','OWNER','FINANCE','FINANCE_CABANG','KEPALA_CABANG','CS_SALES']);
  SELECT jsonb_build_object('ada', p.lembar_foto IS NOT NULL, 'at', p.lembar_at) INTO r FROM public.proof_of_deliveries p WHERE p.shipment_id = p_id;
  RETURN coalesce(r, jsonb_build_object('ada', false, 'at', NULL));
END $$;

CREATE OR REPLACE FUNCTION public.pod_lembar_foto(p_id uuid) RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE f text;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','HUB_MANAGER','SUPER_ADMIN','OWNER','FINANCE','FINANCE_CABANG','KEPALA_CABANG','CS_SALES']);
  SELECT p.lembar_foto INTO f FROM public.proof_of_deliveries p WHERE p.shipment_id = p_id;
  RETURN f;
END $$;

REVOKE ALL ON FUNCTION public.pod_lembar_simpan(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pod_lembar_info(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pod_lembar_foto(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pod_lembar_simpan(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pod_lembar_info(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pod_lembar_foto(uuid) TO authenticated;

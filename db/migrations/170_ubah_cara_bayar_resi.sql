-- 170: Kasir bisa mengubah cara bayar resi yang sudah dibuat (Transfer, COD, atau Tunai/cash) dan resi baru boleh memakai Tunai.
-- COD hanya untuk tujuan Sulawesi Selatan dan tidak bisa dilepas bila sudah ada setoran COD yang masuk.
DO $$
DECLARE r record; n text; k int := 0;
BEGIN
  FOR r IN SELECT p.oid, pg_get_functiondef(p.oid) AS d FROM pg_proc p JOIN pg_namespace s ON s.oid = p.pronamespace
           WHERE s.nspname = 'public' AND p.prokind = 'f' AND pg_get_functiondef(p.oid) LIKE '%NOT IN (''TRANSFER'',''COD'')%'
  LOOP
    n := replace(replace(r.d, 'NOT IN (''TRANSFER'',''COD'')', 'NOT IN (''TRANSFER'',''COD'',''TUNAI'')'),
                 'Pilih metode pembayaran: Transfer atau COD.', 'Pilih metode pembayaran: Transfer, COD, atau Tunai.');
    IF n <> r.d THEN EXECUTE n; k := k + 1; END IF;
  END LOOP;
  IF k = 0 THEN RAISE EXCEPTION 'validasi cara bayar tidak ditemukan'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.resi_set_bayar(p_id uuid, p_cara text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; lama text;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','MITRA_POS']);
  IF p_cara IS NULL OR p_cara NOT IN ('TRANSFER','COD','TUNAI') THEN RAISE EXCEPTION 'Pilih cara bayar: Transfer, COD, atau Tunai.'; END IF;
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
  IF public.my_role() = 'MITRA_POS' AND s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Resi ini bukan dari cabang Anda.'; END IF;
  IF s.status IN ('DELIVERED','CANCELLED') THEN RAISE EXCEPTION 'Resi yang sudah selesai atau dibatalkan tidak bisa diubah cara bayarnya.'; END IF;
  lama := coalesce(s.extra->>'caraBayar', '');
  IF lama = p_cara THEN RETURN jsonb_build_object('ok', true); END IF;
  IF p_cara = 'COD' AND lower(btrim(coalesce(s.dest_province, ''))) <> 'sulawesi selatan' THEN
    RAISE EXCEPTION 'COD hanya untuk tujuan Sulawesi Selatan.'; END IF;
  IF lama = 'COD' AND EXISTS (SELECT 1 FROM public.cod_collections WHERE shipment_id = p_id AND status <> 'DITOLAK') THEN
    RAISE EXCEPTION 'Sudah ada setoran COD untuk resi ini, cara bayar tidak bisa diubah.'; END IF;
  UPDATE public.shipments SET extra = jsonb_set(coalesce(extra, '{}'::jsonb), '{caraBayar}', to_jsonb(p_cara)), updated_at = now() WHERE id = p_id;
  PERFORM public.log_audit('resi_set_bayar', 'shipments', p_id, jsonb_build_object('caraBayar', lama), jsonb_build_object('caraBayar', p_cara));
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.resi_set_bayar(uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resi_set_bayar(uuid,text) TO authenticated;

-- Info cepat untuk tombol "Ubah" di halaman resi: sumber pelanggan + marketing + cara bayar saat ini
CREATE OR REPLACE FUNCTION public.resi_sumber_info(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; nm text;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','MITRA_POS']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id;
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF public.my_role() = 'MITRA_POS' AND s.origin_id IS DISTINCT FROM public.my_branch() THEN RETURN NULL; END IF;
  IF s.marketing_user_id IS NOT NULL THEN SELECT full_name INTO nm FROM public.users WHERE id = s.marketing_user_id; END IF;
  RETURN jsonb_build_object('sumber', s.sumber_pelanggan, 'marketingId', s.marketing_user_id, 'marketingNama', nm);
END $$;
REVOKE ALL ON FUNCTION public.resi_sumber_info(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resi_sumber_info(uuid) TO authenticated;

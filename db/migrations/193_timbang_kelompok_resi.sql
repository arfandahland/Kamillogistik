-- 193 (permintaan gudang, 21 Des 2026): jalan pintas menimbang per kelompok. Daftar kelompok (berat + ukuran sama) yang sudah tercatat
-- di satu resi, supaya Kepala Gudang cukup menekan satu tombol untuk menyamakan barang berikutnya tanpa mengetik ulang.
CREATE OR REPLACE FUNCTION public.timbang_kelompok_resi(p_shipment uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','HUB_MANAGER','WAREHOUSE','DEPO']);
  IF NOT public.can_see(p_shipment) THEN RAISE EXCEPTION 'Resi tidak ditemukan atau bukan tugas Anda.'; END IF;
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('berat', g.w, 'l', g.l, 'wd', g.wd, 'h', g.h, 'jumlah', g.n) ORDER BY g.n DESC, g.w DESC)
    FROM (SELECT weight_kg AS w, l_cm AS l, w_cm AS wd, h_cm AS h, count(*) AS n
          FROM public.shipment_items WHERE shipment_id = p_shipment AND weight_kg IS NOT NULL
          GROUP BY weight_kg, l_cm, w_cm, h_cm ORDER BY count(*) DESC LIMIT 12) g), '[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.timbang_kelompok_resi(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.timbang_kelompok_resi(uuid) TO authenticated;

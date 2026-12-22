-- 214 (permintaan pemilik, 22 Des 2026): timbang banyak resi sekaligus. Bila 100 resi, 20 beratnya sama, 30 sama, dst,
-- petugas gudang memilih resi-resinya, mengisi berat dan ukuran sekali, memotret sekali; semua koli di resi itu tercatat
-- dan setiap resi otomatis mendapat foto timbang. Fotonya disimpan satu kali dan dipakai bersama (hemat ruang).
CREATE TABLE IF NOT EXISTS public.timbang_foto_bersama (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  foto text NOT NULL,
  jumlah_resi int NOT NULL DEFAULT 0,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.timbang_foto_bersama ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.timbang_foto_bersama FROM PUBLIC, anon, authenticated;

ALTER TABLE public.shipment_item_photos ALTER COLUMN foto DROP NOT NULL;
ALTER TABLE public.shipment_item_photos ADD COLUMN IF NOT EXISTS bersama_id uuid REFERENCES public.timbang_foto_bersama(id);

CREATE OR REPLACE FUNCTION public.foto_barang_ambil(p_id uuid) RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE f public.shipment_item_photos;
BEGIN
  SELECT * INTO f FROM public.shipment_item_photos WHERE id = p_id;
  IF NOT FOUND OR auth.uid() IS NULL OR NOT public.can_see(f.shipment_id) THEN RETURN NULL; END IF;
  IF f.bersama_id IS NOT NULL THEN RETURN (SELECT b.foto FROM public.timbang_foto_bersama b WHERE b.id = f.bersama_id); END IF;
  RETURN f.foto;
END $$;

-- Daftar resi di gudang asal yang belum selesai ditimbang (untuk dipilih).
CREATE OR REPLACE FUNCTION public.timbang_antrean() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','HUB_MANAGER','WAREHOUSE','DEPO']);
  RETURN coalesce((SELECT jsonb_agg(x ORDER BY x->>'resiNo') FROM (
    SELECT jsonb_build_object('resiNo', s.resi_no, 'penerima', s.receiver_name, 'tujuan', coalesce(d.city, ''),
             'koli', count(i.id), 'sisa', count(i.id) FILTER (WHERE i.weight_kg IS NULL)) AS x
    FROM public.shipments s JOIN public.shipment_items i ON i.shipment_id = s.id
    LEFT JOIN public.branches_partners d ON d.id = coalesce(s.final_dest_id, s.dest_id)
    WHERE s.status IN ('AT_ORIGIN_HUB','SORTED_INVOICED') AND s.manifest_id IS NULL AND (b IS NULL OR s.origin_id = b)
      AND (r <> 'WAREHOUSE' OR s.current_holder_user_id = auth.uid())
    GROUP BY s.id, s.resi_no, s.receiver_name, d.city
    HAVING count(i.id) FILTER (WHERE i.weight_kg IS NULL) > 0
    LIMIT 400) q), '[]'::jsonb);
END $$;

-- Timbang banyak resi dengan data sama. Semua koli yang belum ditimbang di tiap resi diisi dengan berat/ukuran yang sama.
CREATE OR REPLACE FUNCTION public.timbang_banyak_resi(p_resi text[], p_weight numeric, p_l numeric DEFAULT NULL, p_w numeric DEFAULT NULL, p_h numeric DEFAULT NULL,
  p_foto text DEFAULT NULL, p_catatan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE kode text; s public.shipments; it public.shipment_items; sisa int; fid uuid; n int := 0; koli int := 0; kg numeric := 0; selesai int := 0; hasil jsonb;
  daftar text[];
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','HUB_MANAGER','WAREHOUSE','DEPO']);
  SELECT array_agg(DISTINCT upper(btrim(x))) FILTER (WHERE btrim(x) <> '') INTO daftar FROM unnest(coalesce(p_resi, '{}')) x;
  IF daftar IS NULL OR array_length(daftar, 1) IS NULL THEN RAISE EXCEPTION 'Pilih minimal satu resi.'; END IF;
  IF array_length(daftar, 1) > 200 THEN RAISE EXCEPTION 'Paling banyak 200 resi sekali timbang.'; END IF;
  IF p_foto IS NOT NULL AND (p_foto NOT LIKE 'data:image/jpeg;base64,%' OR length(p_foto) > 800000) THEN
    RAISE EXCEPTION 'Foto timbang tidak valid atau terlalu besar. Ambil ulang fotonya.'; END IF;
  FOREACH kode IN ARRAY daftar LOOP
    SELECT * INTO s FROM public.shipments WHERE upper(resi_no) = kode;
    IF NOT FOUND OR NOT public.can_see(s.id) THEN RAISE EXCEPTION 'Resi % tidak ditemukan atau bukan tugas Anda.', kode; END IF;
    SELECT count(*) INTO sisa FROM public.shipment_items WHERE shipment_id = s.id AND weight_kg IS NULL;
    IF sisa = 0 THEN RAISE EXCEPTION 'Resi % sudah selesai ditimbang. Keluarkan dari pilihan.', kode; END IF;
    SELECT * INTO it FROM public.shipment_items WHERE shipment_id = s.id AND weight_kg IS NULL ORDER BY barcode LIMIT 1;
    hasil := public.measure_items_bulk(it.barcode, sisa, p_weight, p_l, p_w, p_h);
    n := n + 1; koli := koli + sisa; kg := kg + coalesce((hasil->>'batchKg')::numeric, p_weight * sisa);
    IF (hasil->>'remaining')::int = 0 THEN selesai := selesai + 1; END IF;
    IF p_foto IS NOT NULL THEN
      IF fid IS NULL THEN INSERT INTO public.timbang_foto_bersama(foto, created_by) VALUES (p_foto, auth.uid()) RETURNING id INTO fid; END IF;
      INSERT INTO public.shipment_item_photos(shipment_id, item_id, foto, bersama_id, catatan, created_by)
      VALUES (s.id, NULL, NULL, fid, nullif(left(btrim(coalesce(p_catatan, 'Foto timbang bersama')), 200), ''), auth.uid());
    END IF;
  END LOOP;
  IF fid IS NOT NULL THEN UPDATE public.timbang_foto_bersama SET jumlah_resi = n WHERE id = fid; END IF;
  PERFORM public.log_audit('timbang_banyak_resi', 'shipments', NULL, '{}'::jsonb, jsonb_build_object('resi', n, 'koli', koli, 'kg', kg, 'berat', p_weight));
  RETURN jsonb_build_object('ok', true, 'resi', n, 'koli', koli, 'totalKg', kg, 'selesai', selesai, 'foto', fid IS NOT NULL);
END $$;
REVOKE ALL ON FUNCTION public.timbang_antrean(), public.timbang_banyak_resi(text[], numeric, numeric, numeric, numeric, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.timbang_antrean(), public.timbang_banyak_resi(text[], numeric, numeric, numeric, numeric, text, text) TO authenticated;

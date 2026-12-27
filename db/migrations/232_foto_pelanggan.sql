-- 232: foto barang yang boleh dilihat pelanggan di Lacak Resi. Bawaan tertutup; petugas menandai satu per satu (paling banyak 4).
-- Foto bersama (timbang kelompok) tidak boleh ditampilkan karena bisa memuat barang pelanggan lain.
ALTER TABLE public.shipment_item_photos ADD COLUMN publik boolean NOT NULL DEFAULT false;

CREATE FUNCTION public.foto_barang_publik(p_id uuid, p_publik boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE f public.shipment_item_photos; s public.shipments;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','WAREHOUSE','MITRA_POS','DEPO','SUPER_ADMIN']);
  SELECT * INTO f FROM public.shipment_item_photos WHERE id = p_id;
  IF NOT FOUND OR NOT public.can_see(f.shipment_id) THEN RAISE EXCEPTION 'Foto tidak ditemukan.'; END IF;
  SELECT * INTO s FROM public.shipments WHERE id = f.shipment_id FOR UPDATE;
  IF coalesce(p_publik, false) THEN
    IF s.status = 'CANCELLED' THEN RAISE EXCEPTION 'Resi sudah dibatalkan.'; END IF;
    IF f.bersama_id IS NOT NULL THEN RAISE EXCEPTION 'Foto bersama tidak boleh ditampilkan ke pelanggan karena bisa memuat barang pelanggan lain. Ambil foto khusus resi ini.'; END IF;
    IF (SELECT count(*) FROM public.shipment_item_photos WHERE shipment_id = f.shipment_id AND publik AND id <> p_id) >= 4 THEN RAISE EXCEPTION 'Paling banyak 4 foto yang dilihat pelanggan. Sembunyikan salah satu dulu.'; END IF;
  END IF;
  UPDATE public.shipment_item_photos SET publik = coalesce(p_publik, false) WHERE id = p_id;
  PERFORM public.log_audit('foto_barang_publik', 'shipments', f.shipment_id, NULL, jsonb_build_object('foto', p_id, 'publik', coalesce(p_publik, false)));
  RETURN jsonb_build_object('ok', true);
END $$;

CREATE FUNCTION public.public_foto_barang(p_resi text, p_id uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT f.foto FROM public.shipment_item_photos f JOIN public.shipments s ON s.id = f.shipment_id
  WHERE f.id = p_id AND f.publik AND f.bersama_id IS NULL AND length(p_resi) <= 60 AND s.resi_no = upper(trim(p_resi)) AND s.status <> 'CANCELLED';
$$;

CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;
SELECT pg_temp._ganti('foto_barang_list', $a$'milikSaya', f.created_by = auth.uid()$a$, $b$'milikSaya', f.created_by = auth.uid(), 'publik', f.publik, 'bersama', f.bersama_id IS NOT NULL$b$);
SELECT pg_temp._ganti('public_track_extra', $a$'vendorEvents', coalesce($a$, $b$'foto', CASE WHEN s.status = 'CANCELLED' THEN '[]'::jsonb ELSE coalesce((SELECT jsonb_agg(f.id ORDER BY f.created_at) FROM public.shipment_item_photos f WHERE f.shipment_id = s.id AND f.publik AND f.bersama_id IS NULL), '[]'::jsonb) END,
    'vendorEvents', coalesce($b$);

REVOKE ALL ON FUNCTION public.foto_barang_publik(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.foto_barang_publik(uuid, boolean) TO authenticated;
REVOKE ALL ON FUNCTION public.public_foto_barang(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_foto_barang(text, uuid) TO anon, authenticated;

-- Barang di luar manifest saat PIC memindai (arahan pemilik, 19 Des 2026): barang TETAP diterima dan dicatat,
-- lalu Kepala Operasional dan Pemilik diberi tahu untuk menindaklanjuti (masuk manifest mana).
CREATE TABLE IF NOT EXISTS public.barang_asing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  manifest_id uuid NOT NULL REFERENCES public.manifests(id),
  kode text NOT NULL,
  shipment_item_id uuid REFERENCES public.shipment_items(id),
  resi_no text,
  manifest_lain text,
  branch_id uuid,
  scanned_by uuid,
  status text NOT NULL DEFAULT 'TERBUKA' CHECK (status IN ('TERBUKA','DITINDAK')),
  tindak_note text,
  tindak_by uuid,
  tindak_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (manifest_id, kode)
);
CREATE INDEX IF NOT EXISTS barang_asing_status_idx ON public.barang_asing(status, created_at DESC);
ALTER TABLE public.barang_asing ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.barang_asing FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public._catat_barang_asing(p_manifest uuid, p_kode text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE i public.shipment_items; s public.shipments; lain text; baru boolean;
BEGIN
  SELECT * INTO i FROM public.shipment_items WHERE barcode = p_kode;
  IF i.id IS NOT NULL THEN
    SELECT * INTO s FROM public.shipments WHERE id = i.shipment_id;
  ELSE
    SELECT * INTO s FROM public.shipments WHERE resi_no = p_kode;
  END IF;
  IF s.manifest_id IS NOT NULL THEN SELECT code INTO lain FROM public.manifests WHERE id = s.manifest_id; END IF;
  INSERT INTO public.barang_asing(manifest_id, kode, shipment_item_id, resi_no, manifest_lain, branch_id, scanned_by)
  VALUES (p_manifest, p_kode, i.id, s.resi_no, lain, public.my_branch(), auth.uid())
  ON CONFLICT (manifest_id, kode) DO NOTHING;
  GET DIAGNOSTICS baru = ROW_COUNT;
  PERFORM public.log_audit('barang_asing', 'manifests', p_manifest, NULL, jsonb_build_object('kode', p_kode, 'resi', s.resi_no, 'manifestLain', lain));
  RETURN jsonb_build_object('asing', true, 'kode', p_kode, 'resi', s.resi_no, 'manifestLain', lain, 'dikenal', s.id IS NOT NULL);
END $$;
REVOKE ALL ON FUNCTION public._catat_barang_asing(uuid, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION pg_temp.ganti(p_name text, p_dari text, p_ke text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; d text; o oid;
BEGIN
  SELECT count(*), min(p.oid) INTO n, o FROM pg_proc p WHERE p.proname = p_name AND p.pronamespace = 'public'::regnamespace;
  IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % ditemukan % kali (harus 1).', p_name, n; END IF;
  d := pg_get_functiondef(o);
  IF position(p_ke IN d) > 0 AND position(p_dari IN d) = 0 THEN RETURN; END IF;
  IF position(p_dari IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', p_name, p_dari; END IF;
  EXECUTE replace(d, p_dari, p_ke);
END $$;
SELECT pg_temp.ganti('pic_sortir_scan',
  'IF hit = 0 THEN RAISE EXCEPTION ''Barang ini TIDAK ada di manifest ini. Pisahkan dan laporkan ke Kepala Operasional.''; END IF;',
  'IF hit = 0 THEN RETURN public._catat_barang_asing(p_id, c); END IF;');

-- Daftar barang asing untuk satu manifest (PIC dan peran yang boleh melihat manifest itu)
CREATE OR REPLACE FUNCTION public.asing_manifest(p_id uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'kode', a.kode, 'resi', a.resi_no, 'manifestLain', a.manifest_lain, 'status', a.status, 'at', a.created_at) ORDER BY a.created_at DESC), '[]'::jsonb)
  FROM public.barang_asing a WHERE a.manifest_id = p_id AND public.manifest_visible(p_id);
$$;
REVOKE ALL ON FUNCTION public.asing_manifest(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.asing_manifest(uuid) TO authenticated;

-- Kepala Operasional, Pemilik, dan Super Admin melihat semua yang masih terbuka
CREATE OR REPLACE FUNCTION public.ops_asing_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','KEPALA_OPS']);
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'kode', a.kode, 'resi', a.resi_no, 'manifestLain', a.manifest_lain,
    'manifestId', a.manifest_id, 'manifest', m.code, 'cabang', b.name, 'pemindai', u.full_name, 'at', a.created_at) ORDER BY a.created_at DESC), '[]'::jsonb)
    FROM public.barang_asing a JOIN public.manifests m ON m.id = a.manifest_id
    LEFT JOIN public.branches_partners b ON b.id = a.branch_id LEFT JOIN public.users u ON u.id = a.scanned_by WHERE a.status = 'TERBUKA');
END $$;
REVOKE ALL ON FUNCTION public.ops_asing_list() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ops_asing_list() TO authenticated;

CREATE OR REPLACE FUNCTION public.ops_asing_tindak(p_id uuid, p_catatan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','KEPALA_OPS']);
  IF length(btrim(coalesce(p_catatan, ''))) < 5 THEN RAISE EXCEPTION 'Tulis tindak lanjutnya (misalnya: masuk manifest MNF-..., sudah dikonfirmasi ke Kasir).'; END IF;
  UPDATE public.barang_asing SET status = 'DITINDAK', tindak_note = btrim(p_catatan), tindak_by = auth.uid(), tindak_at = now() WHERE id = p_id AND status = 'TERBUKA';
  IF NOT FOUND THEN RAISE EXCEPTION 'Catatan tidak ditemukan atau sudah ditindak.'; END IF;
  PERFORM public.log_audit('barang_asing_tindak', 'barang_asing', p_id, NULL, jsonb_build_object('catatan', btrim(p_catatan)));
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.ops_asing_tindak(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ops_asing_tindak(uuid, text) TO authenticated;

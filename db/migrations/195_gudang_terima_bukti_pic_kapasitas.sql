-- 195 (arahan pemilik, 21 Des 2026): temuan 5, 11, 12 dari docs/panduan/TEMUAN-KETIDAKSINKRONAN.md.
--  5. Perjalanan pelabuhan -> gudang tujuan dicatat: setelah PIC selesai membongkar, Kepala Gudang tujuan menekan "Barang sudah diterima gudang".
--  11. Bukti serah terima Driver -> PIC: PIC wajib foto atau catatan (minimal 10 huruf) saat menerima manifest.
--  12. Kapasitas kontainer: ukuran (20, 40, 40HC) dipilih, muatan (kg dan m3) dihitung dan dibandingkan dengan kapasitas. Resi tetap tidak bisa dipecah per koli.
ALTER TABLE public.manifests
  ADD COLUMN IF NOT EXISTS perlu_gudang boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS gudang_terima_at timestamptz,
  ADD COLUMN IF NOT EXISTS gudang_terima_oleh uuid REFERENCES public.users(id),
  ADD COLUMN IF NOT EXISTS gudang_terima_note text,
  ADD COLUMN IF NOT EXISTS pic_terima_catatan text,
  ADD COLUMN IF NOT EXISTS pic_terima_foto_ada boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.manifest_serah_bukti (
  manifest_id uuid PRIMARY KEY REFERENCES public.manifests(id) ON DELETE CASCADE,
  foto text NOT NULL CHECK (foto ~ '^data:image/(jpeg|png|webp);base64,' AND length(foto) <= 1500000),
  oleh uuid REFERENCES public.users(id),
  at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.manifest_serah_bukti ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.manifest_serah_bukti FROM PUBLIC, anon, authenticated;

-- 11: PIC menerima manifest dengan bukti.
DROP FUNCTION IF EXISTS public.pic_terima_manifest(uuid);
CREATE OR REPLACE FUNCTION public.pic_terima_manifest(p_id uuid, p_foto text DEFAULT NULL, p_catatan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; c text := nullif(btrim(coalesce(p_catatan, '')), '');
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.pic_user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Manifest ini tidak diserahkan kepada Anda.'; END IF;
  IF m.status <> 'SEALED' THEN RAISE EXCEPTION 'Manifest ini tidak lagi menunggu diterima. Status sekarang %.', m.status; END IF;
  IF m.pic_diterima_at IS NULL THEN
    IF p_foto IS NULL AND coalesce(length(c), 0) < 10 THEN
      RAISE EXCEPTION 'Bukti serah terima wajib: foto muatan dari Driver, atau catatan minimal 10 huruf (misalnya nama Driver dan kondisi muatan).'; END IF;
    IF p_foto IS NOT NULL AND (p_foto !~ '^data:image/(jpeg|png|webp);base64,' OR length(p_foto) > 1500000) THEN RAISE EXCEPTION 'Foto tidak valid atau terlalu besar. Ambil ulang.'; END IF;
    IF p_foto IS NOT NULL THEN
      INSERT INTO public.manifest_serah_bukti(manifest_id, foto, oleh) VALUES (p_id, p_foto, auth.uid())
      ON CONFLICT (manifest_id) DO UPDATE SET foto = EXCLUDED.foto, oleh = EXCLUDED.oleh, at = now();
    END IF;
    UPDATE public.manifests SET pic_diterima_at = now(), pic_terima_catatan = c, pic_terima_foto_ada = p_foto IS NOT NULL, updated_at = now() WHERE id = p_id;
    PERFORM public.log_audit('pic_terima_manifest', 'manifests', p_id, NULL, jsonb_build_object('foto', p_foto IS NOT NULL, 'catatan', c));
  END IF;
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.pic_terima_manifest(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pic_terima_manifest(uuid, text, text) TO authenticated;

-- Foto bukti (dimuat terpisah agar detail manifest tetap ringan).
CREATE OR REPLACE FUNCTION public.manifest_serah_bukti_foto(p_id uuid) RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; m public.manifests; f text;
BEGIN
  r := public.require_role(ARRAY['DEPO','KEPALA_OPS','HUB_MANAGER','MITRA_POS','OWNER','SUPER_ADMIN','KEPALA_CABANG','MV']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id;
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF r NOT IN ('OWNER','SUPER_ADMIN','MV') AND public.my_branch() NOT IN (m.origin_id, m.dest_id) THEN RAISE EXCEPTION 'Bukan manifest cabang Anda.'; END IF;
  SELECT foto INTO f FROM public.manifest_serah_bukti WHERE manifest_id = p_id;
  RETURN f;
END $$;
REVOKE ALL ON FUNCTION public.manifest_serah_bukti_foto(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_serah_bukti_foto(uuid) TO authenticated;

-- 5: bongkar oleh PIC menandai manifest perlu diterima gudang.
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS text LANGUAGE plpgsql AS $$
BEGIN
  IF position(a in n) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan: %', left(a, 80); END IF;
  RETURN replace(n, a, b);
END $$;
DO $$ DECLARE d text; n text; BEGIN
  d := pg_get_functiondef('public.manifest_finish_unload'::regproc);
  n := pg_temp._ganti(d, E'UPDATE public.manifests SET status = ''UNLOADED'', unloaded_at = now(),', E'UPDATE public.manifests SET perlu_gudang = (r = ''DEPO''), status = ''UNLOADED'', unloaded_at = now(),');
  EXECUTE n;
  d := pg_get_functiondef('public.manifest_get'::regproc);
  n := pg_temp._ganti(d, '''picNama'',', '''perluGudang'', m.perlu_gudang AND m.gudang_terima_at IS NULL, ''gudangTerimaAt'', m.gudang_terima_at, ''gudangTerimaOleh'', (SELECT full_name FROM public.users WHERE id = m.gudang_terima_oleh), ''picTerimaCatatan'', m.pic_terima_catatan, ''picTerimaFoto'', m.pic_terima_foto_ada, ''picNama'',');
  EXECUTE n;
END $$;

CREATE OR REPLACE FUNCTION public.manifest_gudang_terima(p_id uuid, p_catatan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests;
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER','WAREHOUSE']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.dest_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan untuk gudang Anda.'; END IF;
  IF m.status <> 'UNLOADED' OR NOT m.perlu_gudang THEN RAISE EXCEPTION 'Manifest ini tidak menunggu diterima gudang.'; END IF;
  IF m.gudang_terima_at IS NOT NULL THEN RAISE EXCEPTION 'Sudah diterima gudang.'; END IF;
  UPDATE public.manifests SET gudang_terima_at = now(), gudang_terima_oleh = auth.uid(), gudang_terima_note = nullif(btrim(coalesce(p_catatan, '')), ''), updated_at = now() WHERE id = p_id;
  PERFORM public.log_audit('manifest_gudang_terima', 'manifests', p_id, NULL, jsonb_build_object('catatan', nullif(btrim(coalesce(p_catatan, '')), '')));
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.manifest_gudang_terima(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_gudang_terima(uuid, text) TO authenticated;

-- 12: kapasitas kontainer.
CREATE OR REPLACE FUNCTION public.manifest_set_ukuran(p_id uuid, p_ukuran text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; m public.manifests;
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','DEPO']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan dari cabang Anda.'; END IF;
  IF m.status NOT IN ('OPEN','SEALED') THEN RAISE EXCEPTION 'Ukuran kontainer hanya bisa diubah sebelum berangkat.'; END IF;
  IF p_ukuran NOT IN ('20','40','40HC') THEN RAISE EXCEPTION 'Ukuran kontainer harus 20, 40, atau 40HC.'; END IF;
  IF coalesce(m.moda_detail->>'kunciAt', '') <> '' THEN RAISE EXCEPTION 'Kontainer sudah dikunci. Buka kunci dulu bila ukuran perlu diubah.'; END IF;
  UPDATE public.manifests SET moda_detail = coalesce(moda_detail, '{}'::jsonb) || jsonb_build_object('ukuranKontainer', p_ukuran), updated_at = now() WHERE id = p_id;
  RETURN public.manifest_muatan(p_id);
END $$;
REVOKE ALL ON FUNCTION public.manifest_set_ukuran(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_set_ukuran(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.manifest_muatan(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; m public.manifests; kg numeric; m3 numeric; u text; capkg numeric; capm3 numeric; tanpa int;
BEGIN
  r := public.require_role(ARRAY['MITRA_POS','DEPO','KEPALA_OPS','HUB_MANAGER','OWNER','SUPER_ADMIN','MV']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Manifest tidak ditemukan.'; END IF;
  IF r NOT IN ('OWNER','SUPER_ADMIN','MV') AND public.my_branch() NOT IN (m.origin_id, m.dest_id) THEN RAISE EXCEPTION 'Bukan manifest cabang Anda.'; END IF;
  SELECT coalesce(sum(i.weight_kg), 0), coalesce(sum(i.l_cm * i.w_cm * i.h_cm) / 1000000.0, 0), count(*) FILTER (WHERE i.weight_kg IS NULL OR i.l_cm IS NULL OR i.w_cm IS NULL OR i.h_cm IS NULL)
    INTO kg, m3, tanpa
    FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = p_id;
  u := m.moda_detail->>'ukuranKontainer';
  capkg := CASE u WHEN '20' THEN 24000 WHEN '40' THEN 26000 WHEN '40HC' THEN 26000 END;
  capm3 := CASE u WHEN '20' THEN 33 WHEN '40' THEN 67 WHEN '40HC' THEN 76 END;
  RETURN jsonb_build_object('kg', round(kg, 1), 'm3', round(m3, 2), 'ukuran', u, 'kapKg', capkg, 'kapM3', capm3,
    'persenKg', CASE WHEN capkg IS NULL THEN NULL ELSE round(kg / capkg * 100) END,
    'persenM3', CASE WHEN capm3 IS NULL THEN NULL ELSE round(m3 / capm3 * 100) END,
    'melebihi', coalesce(kg > capkg OR m3 > capm3, false), 'barangTanpaUkuran', tanpa);
END $$;
REVOKE ALL ON FUNCTION public.manifest_muatan(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_muatan(uuid) TO authenticated;

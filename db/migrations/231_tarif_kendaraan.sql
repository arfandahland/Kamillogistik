-- 231 (tahap 4): tarif kendaraan dan alat berat per tipe dan rute, dengan tanggal mulai berlaku.
-- Hanya Finance Pusat dan Super Admin yang mengubah. Di Buat Resi tarif ini harga awal yang boleh diubah Kasir;
-- harga terkunci pada resi (tagihanKasir), jadi perubahan daftar tidak mengubah resi lama.
-- Harga baru = baris baru dengan tanggal berlaku. Harga 0 = tidak dipakai lagi mulai tanggal itu.
CREATE TABLE public.tarif_kendaraan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kategori text NOT NULL CHECK (kategori IN ('KENDARAAN','ALAT_BERAT')),
  tipe text NOT NULL CHECK (length(tipe) BETWEEN 2 AND 80),
  origin_id uuid NOT NULL REFERENCES public.branches_partners(id),
  dest_id uuid NOT NULL REFERENCES public.branches_partners(id),
  harga bigint NOT NULL CHECK (harga BETWEEN 0 AND 100000000000),
  berlaku_mulai date NOT NULL,
  dibuat_oleh uuid REFERENCES public.users(id),
  dibuat_at timestamptz NOT NULL DEFAULT now(),
  CHECK (origin_id <> dest_id)
);
CREATE UNIQUE INDEX tarif_kendaraan_kunci ON public.tarif_kendaraan (origin_id, dest_id, kategori, lower(tipe), berlaku_mulai);
ALTER TABLE public.tarif_kendaraan ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tarif_kendaraan FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.tarif_kendaraan_simpan(p_kategori text, p_tipe text, p_asal uuid, p_tujuan uuid, p_harga bigint, p_mulai date DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE t text := regexp_replace(btrim(coalesce(p_tipe, '')), '\s+', ' ', 'g'); hari date := (now() AT TIME ZONE 'Asia/Jakarta')::date; m date; baru uuid;
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE','SUPER_ADMIN']);
  m := coalesce(p_mulai, hari);
  IF coalesce(p_kategori, '') NOT IN ('KENDARAAN','ALAT_BERAT') THEN RAISE EXCEPTION 'Pilih kategori: kendaraan atau alat berat.'; END IF;
  IF length(t) < 2 OR length(t) > 80 THEN RAISE EXCEPTION 'Isi tipe kendaraan, 2 sampai 80 huruf.'; END IF;
  IF p_asal IS NULL OR p_tujuan IS NULL OR p_asal = p_tujuan THEN RAISE EXCEPTION 'Pilih asal dan tujuan yang berbeda.'; END IF;
  IF p_harga IS NULL OR p_harga < 0 OR p_harga > 100000000000 THEN RAISE EXCEPTION 'Isi harga dengan benar (0 untuk menghentikan).'; END IF;
  IF m < hari THEN RAISE EXCEPTION 'Tanggal berlaku tidak boleh sebelum hari ini.'; END IF;
  INSERT INTO public.tarif_kendaraan(kategori, tipe, origin_id, dest_id, harga, berlaku_mulai, dibuat_oleh)
  VALUES (p_kategori, t, p_asal, p_tujuan, p_harga, m, auth.uid())
  ON CONFLICT (origin_id, dest_id, kategori, lower(tipe), berlaku_mulai) DO UPDATE SET harga = EXCLUDED.harga, tipe = EXCLUDED.tipe, dibuat_oleh = EXCLUDED.dibuat_oleh, dibuat_at = now()
  RETURNING id INTO baru;
  PERFORM public.log_audit('tarif_kendaraan_simpan', 'tarif_kendaraan', baru, NULL, jsonb_build_object('tipe', t, 'harga', p_harga, 'mulai', m));
  RETURN jsonb_build_object('ok', true, 'mulai', m);
END $$;

-- Daftar untuk Finance/Owner: harga yang berlaku sekarang dan yang akan datang.
CREATE FUNCTION public.tarif_kendaraan_daftar() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE hari date := (now() AT TIME ZONE 'Asia/Jakarta')::date;
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE','SUPER_ADMIN','OWNER']);
  RETURN jsonb_build_object(
    'cabang', coalesce((SELECT jsonb_agg(jsonb_build_object('id', id, 'nama', name, 'kota', city) ORDER BY city) FROM public.branches_partners WHERE status = 'ACTIVE'), '[]'::jsonb),
    'tarif', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.asal, x.tujuan, x.tipe, x.mulai) FROM (
      SELECT t.id, t.kategori, t.tipe, t.origin_id AS "asalId", t.dest_id AS "tujuanId", o.city AS asal, d.city AS tujuan, t.harga, t.berlaku_mulai AS mulai, t.berlaku_mulai > hari AS nanti
      FROM public.tarif_kendaraan t JOIN public.branches_partners o ON o.id = t.origin_id JOIN public.branches_partners d ON d.id = t.dest_id
      WHERE t.berlaku_mulai > hari OR (t.harga > 0 AND t.berlaku_mulai = (SELECT max(u.berlaku_mulai) FROM public.tarif_kendaraan u WHERE u.origin_id = t.origin_id AND u.dest_id = t.dest_id AND u.kategori = t.kategori AND lower(u.tipe) = lower(t.tipe) AND u.berlaku_mulai <= hari))
    ) x), '[]'::jsonb));
END $$;

-- Harga awal untuk Kasir: yang berlaku hari ini, asal = cabang Kasir.
CREATE FUNCTION public.tarif_kendaraan_kasir() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE hari date := (now() AT TIME ZONE 'Asia/Jakarta')::date; b uuid;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','SUPER_ADMIN']);
  b := public.my_branch();
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('kategori', x.kategori, 'tipe', x.tipe, 'tujuanId', x.dest_id, 'harga', x.harga) ORDER BY x.tipe) FROM (
    SELECT DISTINCT ON (dest_id, kategori, lower(tipe)) kategori, tipe, dest_id, harga FROM public.tarif_kendaraan
    WHERE origin_id = b AND berlaku_mulai <= hari ORDER BY dest_id, kategori, lower(tipe), berlaku_mulai DESC) x WHERE x.harga > 0), '[]'::jsonb);
END $$;

REVOKE ALL ON FUNCTION public.tarif_kendaraan_simpan(text,text,uuid,uuid,bigint,date), public.tarif_kendaraan_daftar(), public.tarif_kendaraan_kasir() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.tarif_kendaraan_simpan(text,text,uuid,uuid,bigint,date), public.tarif_kendaraan_daftar(), public.tarif_kendaraan_kasir() TO authenticated;

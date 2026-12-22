-- 205: Inventaris kantor cabang. Admin Keuangan Cabang mencatat barang milik kantor (komputer, printer Zebra, kendaraan, rak, dll);
-- Finance Pusat, Pemilik, dan Super Admin melihat semua cabang. Tidak ada hapus: barang hanya bisa "dilepas" (dijual, rusak, hilang, dihibahkan) dengan alasan.
CREATE TABLE IF NOT EXISTS public.inventaris (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id uuid NOT NULL REFERENCES public.branches_partners(id),
  kode text NOT NULL,
  nama text NOT NULL CHECK (length(btrim(nama)) >= 2),
  kategori text NOT NULL CHECK (kategori IN ('KOMPUTER','PRINTER_SCANNER','KENDARAAN','PERABOT','ALAT_GUDANG','ELEKTRONIK','LAINNYA')),
  jumlah int NOT NULL DEFAULT 1 CHECK (jumlah BETWEEN 1 AND 100000),
  kondisi text NOT NULL DEFAULT 'BAIK' CHECK (kondisi IN ('BAIK','PERLU_SERVIS','RUSAK')),
  lokasi text,
  penanggung_jawab text,
  no_seri text,
  tgl_beli date,
  harga_beli bigint CHECK (harga_beli IS NULL OR harga_beli >= 0),
  catatan text,
  status text NOT NULL DEFAULT 'AKTIF' CHECK (status IN ('AKTIF','DILEPAS')),
  lepas_alasan text, lepas_jenis text CHECK (lepas_jenis IS NULL OR lepas_jenis IN ('DIJUAL','RUSAK_BERAT','HILANG','DIHIBAHKAN')), lepas_at timestamptz,
  dicatat_by uuid REFERENCES public.users(id),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (branch_id, kode)
);
ALTER TABLE public.inventaris ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.inventaris FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.inventaris_add(p_nama text, p_kategori text, p_jumlah int, p_kondisi text, p_lokasi text, p_pj text, p_no_seri text, p_tgl_beli date, p_harga bigint, p_catatan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch(); n int; k text; id uuid; cab text;
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE_CABANG','SUPER_ADMIN']);
  IF b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke cabang.'; END IF;
  IF p_tgl_beli IS NOT NULL AND p_tgl_beli > current_date THEN RAISE EXCEPTION 'Tanggal beli tidak boleh di masa depan.'; END IF;
  SELECT coalesce(max(substring(i.kode FROM '(\d+)$')::int), 0) + 1 INTO n FROM public.inventaris i WHERE i.branch_id = b;
  SELECT upper(left(regexp_replace(coalesce(code, 'KTR'), '[^A-Za-z0-9]', '', 'g'), 4)) INTO cab FROM public.branches_partners WHERE branches_partners.id = b;
  k := 'INV-' || coalesce(nullif(cab, ''), 'KTR') || '-' || lpad(n::text, 4, '0');
  INSERT INTO public.inventaris(branch_id, kode, nama, kategori, jumlah, kondisi, lokasi, penanggung_jawab, no_seri, tgl_beli, harga_beli, catatan, dicatat_by)
  VALUES (b, k, btrim(p_nama), p_kategori, coalesce(p_jumlah, 1), coalesce(nullif(p_kondisi, ''), 'BAIK'), nullif(left(btrim(coalesce(p_lokasi, '')), 80), ''), nullif(left(btrim(coalesce(p_pj, '')), 80), ''),
          nullif(left(btrim(coalesce(p_no_seri, '')), 60), ''), p_tgl_beli, p_harga, nullif(left(btrim(coalesce(p_catatan, '')), 300), ''), auth.uid()) RETURNING inventaris.id INTO id;
  PERFORM public.log_audit('inventaris_add', 'inventaris', id, NULL, jsonb_build_object('kode', k, 'nama', btrim(p_nama)));
  RETURN jsonb_build_object('id', id, 'kode', k);
END $$;

CREATE OR REPLACE FUNCTION public.inventaris_ubah(p_id uuid, p_kondisi text, p_lokasi text, p_pj text, p_jumlah int, p_catatan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text;
BEGIN
  r := public.require_role(ARRAY['FINANCE_CABANG','SUPER_ADMIN']);
  UPDATE public.inventaris SET kondisi = coalesce(nullif(p_kondisi, ''), kondisi), lokasi = nullif(left(btrim(coalesce(p_lokasi, '')), 80), ''), penanggung_jawab = nullif(left(btrim(coalesce(p_pj, '')), 80), ''),
         jumlah = coalesce(p_jumlah, jumlah), catatan = nullif(left(btrim(coalesce(p_catatan, '')), 300), ''), updated_at = now()
   WHERE id = p_id AND status = 'AKTIF' AND (r = 'SUPER_ADMIN' OR branch_id = public.my_branch());
  IF NOT FOUND THEN RAISE EXCEPTION 'Barang tidak ditemukan atau sudah dilepas.'; END IF;
  PERFORM public.log_audit('inventaris_ubah', 'inventaris', p_id, NULL, jsonb_build_object('kondisi', p_kondisi, 'jumlah', p_jumlah));
  RETURN jsonb_build_object('ok', true);
END $$;

CREATE OR REPLACE FUNCTION public.inventaris_lepas(p_id uuid, p_jenis text, p_alasan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text;
BEGIN
  r := public.require_role(ARRAY['FINANCE_CABANG','SUPER_ADMIN']);
  IF p_jenis NOT IN ('DIJUAL','RUSAK_BERAT','HILANG','DIHIBAHKAN') THEN RAISE EXCEPTION 'Pilih alasan pelepasan barang.'; END IF;
  IF length(btrim(coalesce(p_alasan, ''))) < 5 THEN RAISE EXCEPTION 'Tulis keterangan pelepasan (minimal 5 huruf).'; END IF;
  UPDATE public.inventaris SET status = 'DILEPAS', lepas_jenis = p_jenis, lepas_alasan = btrim(p_alasan), lepas_at = now(), updated_at = now()
   WHERE id = p_id AND status = 'AKTIF' AND (r = 'SUPER_ADMIN' OR branch_id = public.my_branch());
  IF NOT FOUND THEN RAISE EXCEPTION 'Barang tidak ditemukan atau sudah dilepas.'; END IF;
  PERFORM public.log_audit('inventaris_lepas', 'inventaris', p_id, NULL, jsonb_build_object('jenis', p_jenis, 'alasan', btrim(p_alasan)));
  RETURN jsonb_build_object('ok', true);
END $$;

CREATE OR REPLACE FUNCTION public.inventaris_list(p_status text DEFAULT 'AKTIF', p_kategori text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid;
BEGIN
  r := public.require_role(ARRAY['FINANCE_CABANG','FINANCE','SUPER_ADMIN','OWNER']);
  b := CASE WHEN r = 'FINANCE_CABANG' THEN public.my_branch() ELSE NULL END;
  RETURN jsonb_build_object(
    'ringkas', (SELECT jsonb_build_object('jenis', count(*), 'unit', coalesce(sum(jumlah), 0), 'nilai', coalesce(sum(harga_beli * jumlah), 0),
                  'bermasalah', count(*) FILTER (WHERE kondisi <> 'BAIK')) FROM public.inventaris x WHERE x.status = 'AKTIF' AND (b IS NULL OR x.branch_id = b)),
    'items', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'kode', x.kode, 'nama', x.nama, 'kategori', x.kategori, 'jumlah', x.jumlah, 'kondisi', x.kondisi, 'lokasi', x.lokasi,
        'pj', x.penanggung_jawab, 'noSeri', x.no_seri, 'tglBeli', x.tgl_beli, 'harga', x.harga_beli, 'catatan', x.catatan, 'status', x.status, 'lepasJenis', x.lepas_jenis, 'lepasAlasan', x.lepas_alasan,
        'cabang', bp.name) ORDER BY bp.name, x.kode), '[]'::jsonb)
      FROM public.inventaris x JOIN public.branches_partners bp ON bp.id = x.branch_id
      WHERE (b IS NULL OR x.branch_id = b) AND x.status = coalesce(nullif(p_status, ''), 'AKTIF') AND (p_kategori IS NULL OR p_kategori = '' OR x.kategori = p_kategori)));
END $$;

REVOKE ALL ON FUNCTION public.inventaris_add(text,text,int,text,text,text,text,date,bigint,text), public.inventaris_ubah(uuid,text,text,text,int,text), public.inventaris_lepas(uuid,text,text), public.inventaris_list(text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.inventaris_add(text,text,int,text,text,text,text,date,bigint,text), public.inventaris_ubah(uuid,text,text,text,int,text), public.inventaris_lepas(uuid,text,text), public.inventaris_list(text,text) TO authenticated;

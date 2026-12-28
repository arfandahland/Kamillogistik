-- 238: Surat Jalan Driver (arahan pemilik, 28 Des 2026). Kepala Operasional menggabungkan beberapa manifest buatan Kasir
-- ke satu kendaraan. Driver menunjukkan QR di HP, PIC memindai lalu menerima tiap manifest lewat alur penerimaan yang sudah ada.
CREATE TABLE IF NOT EXISTS public.surat_jalan_driver (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nomor text NOT NULL UNIQUE,
  branch_id uuid NOT NULL REFERENCES public.branches_partners(id),
  driver_user_id uuid NOT NULL REFERENCES public.users(id),
  plat text NOT NULL,
  jenis text NOT NULL,
  catatan text,
  status text NOT NULL DEFAULT 'AKTIF' CHECK (status IN ('AKTIF','BATAL')),
  batal_alasan text,
  dibuat_by uuid REFERENCES public.users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS surat_jalan_driver_cabang_idx ON public.surat_jalan_driver(branch_id, created_at DESC);
CREATE INDEX IF NOT EXISTS surat_jalan_driver_driver_idx ON public.surat_jalan_driver(driver_user_id, created_at DESC);
ALTER TABLE public.surat_jalan_driver ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.surat_jalan_driver FROM PUBLIC, anon, authenticated;

ALTER TABLE public.manifests ADD COLUMN IF NOT EXISTS surat_jalan_id uuid REFERENCES public.surat_jalan_driver(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS manifests_surat_jalan_idx ON public.manifests(surat_jalan_id) WHERE surat_jalan_id IS NOT NULL;

-- Selama belum diserahterimakan, Driver manifest di dalam surat jalan tidak boleh diganti satu per satu.
CREATE OR REPLACE FUNCTION public._sj_kunci_driver() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF OLD.surat_jalan_id IS NOT NULL AND NEW.surat_jalan_id = OLD.surat_jalan_id AND NEW.driver_user_id IS DISTINCT FROM OLD.driver_user_id
     AND OLD.status IN ('OPEN','SEALED') AND OLD.pic_diterima_at IS NULL THEN
    RAISE EXCEPTION 'Manifest ini ada di surat jalan %. Batalkan surat jalannya untuk mengganti Driver.',
      (SELECT nomor FROM public.surat_jalan_driver WHERE id = OLD.surat_jalan_id);
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._sj_kunci_driver() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS sj_kunci_driver ON public.manifests;
CREATE TRIGGER sj_kunci_driver BEFORE UPDATE OF driver_user_id ON public.manifests FOR EACH ROW EXECUTE FUNCTION public._sj_kunci_driver();

CREATE OR REPLACE FUNCTION public._sj_boleh(p_id uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid := public.my_branch(); s public.surat_jalan_driver;
BEGIN
  r := public.require_role(ARRAY['KEPALA_OPS','SUPER_ADMIN','OWNER','DRIVER','DEPO','HUB_MANAGER']);
  SELECT * INTO s FROM public.surat_jalan_driver WHERE id = p_id;
  IF NOT FOUND THEN RETURN false; END IF;
  RETURN CASE
    WHEN r IN ('SUPER_ADMIN','OWNER') THEN true
    WHEN r = 'KEPALA_OPS' THEN b IS NULL OR s.branch_id = b
    WHEN r = 'DRIVER' THEN s.driver_user_id = auth.uid()
    WHEN r = 'DEPO' THEN EXISTS (SELECT 1 FROM public.manifests m WHERE m.surat_jalan_id = s.id AND m.pic_user_id = auth.uid())
    ELSE EXISTS (SELECT 1 FROM public.manifests m WHERE m.surat_jalan_id = s.id AND (m.origin_id = b OR m.dest_id = b))
  END;
END $$;
REVOKE ALL ON FUNCTION public._sj_boleh(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.sj_siap() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch();
BEGIN
  PERFORM public.require_role(ARRAY['KEPALA_OPS','SUPER_ADMIN']);
  RETURN jsonb_build_object(
    'manifest', coalesce((SELECT jsonb_agg(jsonb_build_object('id', m.id, 'kode', coalesce(m.code, left(m.id::text, 8)), 'status', m.status,
        'asal', o.name, 'tujuan', d.name, 'resi', (SELECT count(*) FROM public.shipments s WHERE s.manifest_id = m.id)) ORDER BY o.name, m.sealed_at NULLS LAST, m.created_at)
      FROM public.manifests m JOIN public.branches_partners o ON o.id = m.origin_id LEFT JOIN public.branches_partners d ON d.id = m.dest_id
      WHERE m.type = 'MASTER' AND m.status IN ('OPEN','SEALED') AND m.surat_jalan_id IS NULL AND m.pic_diterima_at IS NULL AND (b IS NULL OR m.origin_id = b)
        AND EXISTS (SELECT 1 FROM public.shipments s WHERE s.manifest_id = m.id)), '[]'::jsonb),
    'driver', coalesce((SELECT jsonb_agg(jsonb_build_object('id', u.id, 'nama', u.full_name, 'cabang', bp.name) ORDER BY bp.name, u.full_name)
      FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id LEFT JOIN public.branches_partners bp ON bp.id = ep.branch_id
      WHERE ep.role = 'DRIVER' AND u.status = 'ACTIVE' AND (b IS NULL OR ep.branch_id = b)), '[]'::jsonb));
END $$;

CREATE OR REPLACE FUNCTION public.sj_buat(p_manifest uuid[], p_driver uuid, p_plat text, p_jenis text, p_catatan text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch(); ids uuid[]; asal uuid; n int; kode text; tgl text; urut int; v_nomor text; sid uuid;
  plat text := upper(regexp_replace(btrim(coalesce(p_plat, '')), '\s+', ' ', 'g'));
BEGIN
  PERFORM public.require_role(ARRAY['KEPALA_OPS','SUPER_ADMIN']);
  SELECT array_agg(DISTINCT x) INTO ids FROM unnest(p_manifest) x WHERE x IS NOT NULL;
  IF ids IS NULL THEN RAISE EXCEPTION 'Pilih minimal satu manifest.'; END IF;
  IF cardinality(ids) > 30 THEN RAISE EXCEPTION 'Maksimal 30 manifest dalam satu surat jalan.'; END IF;
  IF length(plat) < 3 OR length(plat) > 15 THEN RAISE EXCEPTION 'Isi plat nomor kendaraan.'; END IF;
  IF length(btrim(coalesce(p_jenis, ''))) < 3 THEN RAISE EXCEPTION 'Pilih jenis kendaraan.'; END IF;
  PERFORM 1 FROM public.manifests m WHERE m.id = ANY(ids) FOR UPDATE;
  SELECT count(*), min(m.origin_id::text)::uuid INTO n, asal FROM public.manifests m
   WHERE m.id = ANY(ids) AND m.type = 'MASTER' AND m.status IN ('OPEN','SEALED') AND m.surat_jalan_id IS NULL AND m.pic_diterima_at IS NULL
     AND (b IS NULL OR m.origin_id = b) AND EXISTS (SELECT 1 FROM public.shipments s WHERE s.manifest_id = m.id);
  IF n <> cardinality(ids) THEN RAISE EXCEPTION 'Ada manifest yang tidak lagi tersedia (kosong, sudah berangkat, atau sudah di surat jalan lain). Muat ulang halaman.'; END IF;
  IF (SELECT count(DISTINCT m.origin_id) FROM public.manifests m WHERE m.id = ANY(ids)) > 1 THEN RAISE EXCEPTION 'Satu kendaraan hanya memuat dari satu cabang asal.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.employee_profiles ep JOIN public.users u ON u.id = ep.user_id
                  WHERE ep.role = 'DRIVER' AND u.status = 'ACTIVE' AND u.id = p_driver AND ep.branch_id = asal) THEN
    RAISE EXCEPTION 'Driver tidak ditemukan di cabang asal manifest.'; END IF;
  SELECT coalesce(bp.code, 'PST') INTO kode FROM public.branches_partners bp WHERE bp.id = asal;
  tgl := to_char(now() AT TIME ZONE 'Asia/Makassar', 'YYMMDD');
  PERFORM pg_advisory_xact_lock(hashtext('sjd:' || kode || tgl));
  SELECT coalesce(max(split_part(s.nomor, '-', 4)::int), 0) + 1 INTO urut FROM public.surat_jalan_driver s WHERE s.nomor LIKE 'SJD-' || kode || '-' || tgl || '-%';
  v_nomor := 'SJD-' || kode || '-' || tgl || '-' || lpad(urut::text, 2, '0');
  INSERT INTO public.surat_jalan_driver(nomor, branch_id, driver_user_id, plat, jenis, catatan, dibuat_by)
  VALUES (v_nomor, asal, p_driver, plat, left(btrim(p_jenis), 40), nullif(left(btrim(coalesce(p_catatan, '')), 300), ''), auth.uid()) RETURNING surat_jalan_driver.id INTO sid;
  UPDATE public.manifests SET surat_jalan_id = sid, driver_user_id = p_driver, driver_ditugaskan_at = now(), driver_ditugaskan_oleh = auth.uid(), updated_at = now() WHERE id = ANY(ids);
  PERFORM public.log_audit('sj_buat', 'surat_jalan_driver', sid, NULL, jsonb_build_object('nomor', v_nomor, 'manifest', cardinality(ids), 'driver', p_driver));
  RETURN jsonb_build_object('id', sid, 'nomor', v_nomor);
END $$;

CREATE OR REPLACE FUNCTION public.sj_batal(p_id uuid, p_alasan text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.surat_jalan_driver;
BEGIN
  PERFORM public.require_role(ARRAY['KEPALA_OPS','SUPER_ADMIN']);
  IF length(btrim(coalesce(p_alasan, ''))) < 5 THEN RAISE EXCEPTION 'Tulis alasan pembatalan (minimal 5 huruf).'; END IF;
  SELECT * INTO s FROM public.surat_jalan_driver WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR NOT public._sj_boleh(p_id) OR s.status <> 'AKTIF' THEN RAISE EXCEPTION 'Surat jalan tidak ditemukan atau sudah dibatalkan.'; END IF;
  PERFORM 1 FROM public.manifests m WHERE m.surat_jalan_id = p_id FOR UPDATE;
  IF EXISTS (SELECT 1 FROM public.manifests m WHERE m.surat_jalan_id = p_id AND (m.status NOT IN ('OPEN','SEALED') OR m.pic_diterima_at IS NOT NULL)) THEN
    RAISE EXCEPTION 'Sebagian muatan sudah berangkat atau sudah diterima, surat jalan tidak bisa dibatalkan.'; END IF;
  UPDATE public.manifests SET surat_jalan_id = NULL, driver_user_id = NULL, driver_ditugaskan_at = NULL, driver_ditugaskan_oleh = NULL, updated_at = now() WHERE surat_jalan_id = p_id;
  UPDATE public.surat_jalan_driver SET status = 'BATAL', batal_alasan = left(btrim(p_alasan), 300) WHERE id = p_id;
  PERFORM public.log_audit('sj_batal', 'surat_jalan_driver', p_id, NULL, jsonb_build_object('alasan', btrim(p_alasan)));
  RETURN jsonb_build_object('ok', true);
END $$;

CREATE OR REPLACE FUNCTION public.sj_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['KEPALA_OPS','SUPER_ADMIN','OWNER','DRIVER']);
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(z) - 'urut' ORDER BY z.urut DESC) FROM (
    SELECT s.id, s.nomor, u.full_name AS driver, s.plat, s.jenis, s.status, s.created_at AS "dibuatAt", s.created_at AS urut,
      (SELECT count(*) FROM public.manifests m WHERE m.surat_jalan_id = s.id)::int AS manifest,
      (SELECT count(*) FROM public.manifests m WHERE m.surat_jalan_id = s.id AND (m.pic_diterima_at IS NOT NULL OR m.status IN ('ARRIVED','UNLOADED')))::int AS diterima,
      (SELECT string_agg(DISTINCT d.name, ', ') FROM public.manifests m JOIN public.branches_partners d ON d.id = m.dest_id WHERE m.surat_jalan_id = s.id) AS tujuan
    FROM public.surat_jalan_driver s JOIN public.users u ON u.id = s.driver_user_id
    WHERE CASE WHEN r = 'DRIVER' THEN s.driver_user_id = auth.uid() AND s.status = 'AKTIF' WHEN r = 'KEPALA_OPS' THEN b IS NULL OR s.branch_id = b ELSE true END
    ORDER BY s.created_at DESC LIMIT 100) z), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.sj_detail(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public._sj_boleh(p_id) THEN RAISE EXCEPTION 'Surat jalan tidak ditemukan atau bukan tugas Anda.'; END IF;
  RETURN (SELECT jsonb_build_object('id', s.id, 'nomor', s.nomor, 'status', s.status, 'alasanBatal', s.batal_alasan, 'driver', u.full_name, 'plat', s.plat, 'jenis', s.jenis,
      'catatan', s.catatan, 'cabang', bp.name, 'dibuatOleh', o.full_name, 'dibuatAt', s.created_at,
      'manifest', coalesce((SELECT jsonb_agg(jsonb_build_object('id', m.id, 'kode', coalesce(m.code, left(m.id::text, 8)), 'status', m.status, 'tujuan', d.name,
          'pic', p.full_name, 'milikSaya', m.pic_user_id IS NOT DISTINCT FROM auth.uid(), 'diterimaAt', m.pic_diterima_at, 'diterima', m.pic_diterima_at IS NOT NULL OR m.status IN ('ARRIVED','UNLOADED'),
          'resi', coalesce((SELECT jsonb_agg(jsonb_build_object('resiNo', h.resi_no, 'penerima', h.receiver_name,
              'koli', (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = h.id),
              'kg', (SELECT coalesce(sum(i.weight_kg), 0) FROM public.shipment_items i WHERE i.shipment_id = h.id)) ORDER BY h.resi_no)
            FROM public.shipments h WHERE h.manifest_id = m.id), '[]'::jsonb)) ORDER BY d.name, m.code)
        FROM public.manifests m LEFT JOIN public.branches_partners d ON d.id = m.dest_id LEFT JOIN public.users p ON p.id = m.pic_user_id
        WHERE m.surat_jalan_id = s.id), '[]'::jsonb))
    FROM public.surat_jalan_driver s JOIN public.users u ON u.id = s.driver_user_id JOIN public.branches_partners bp ON bp.id = s.branch_id
    LEFT JOIN public.users o ON o.id = s.dibuat_by WHERE s.id = p_id);
END $$;

CREATE OR REPLACE FUNCTION public.sj_cari(p_nomor text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE c text := upper(btrim(coalesce(p_nomor, ''))); sid uuid; st text;
BEGIN
  PERFORM public.require_role(ARRAY['KEPALA_OPS','SUPER_ADMIN','OWNER','DRIVER','DEPO','HUB_MANAGER']);
  SELECT id, status INTO sid, st FROM public.surat_jalan_driver WHERE nomor = c;
  IF sid IS NULL OR NOT public._sj_boleh(sid) THEN
    RAISE EXCEPTION 'Surat jalan tidak dikenali atau belum diserahkan kepada Anda. Minta Kepala Operasional menyerahkan manifestnya.'; END IF;
  RETURN jsonb_build_object('id', sid, 'nomor', c, 'status', st);
END $$;

DO $mig$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['sj_siap()','sj_buat(uuid[],uuid,text,text,text)','sj_batal(uuid,text)','sj_list()','sj_detail(uuid)','sj_cari(text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $mig$;

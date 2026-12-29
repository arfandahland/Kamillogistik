-- 252: kotak notifikasi di dalam aplikasi. (Tabel public.notifications tetap untuk antrean WhatsApp.)
CREATE TABLE public.notif_app (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  judul text NOT NULL,
  isi text NOT NULL,
  href text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  dibaca_at timestamptz
);
CREATE INDEX notif_app_user_idx ON public.notif_app(user_id, created_at DESC);
CREATE INDEX notif_app_belum_idx ON public.notif_app(user_id) WHERE dibaca_at IS NULL;
ALTER TABLE public.notif_app ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.notif_app FROM PUBLIC, anon, authenticated;

-- Kirim ke satu orang; pelaku sendiri tidak perlu diberi tahu.
CREATE FUNCTION public._notif_user(p_user uuid, p_judul text, p_isi text, p_href text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  INSERT INTO public.notif_app(user_id, judul, isi, href)
  SELECT u.id, p_judul, left(coalesce(p_isi, ''), 200), p_href FROM public.users u
   WHERE u.id = p_user AND u.status = 'ACTIVE' AND u.id IS DISTINCT FROM auth.uid();
$$;
-- Kirim ke semua pemegang peran; p_branch kosong = semua cabang.
CREATE FUNCTION public._notif_peran(p_roles text[], p_branch uuid, p_judul text, p_isi text, p_href text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  INSERT INTO public.notif_app(user_id, judul, isi, href)
  SELECT u.id, p_judul, left(coalesce(p_isi, ''), 200), p_href FROM public.employee_profiles e JOIN public.users u ON u.id = e.user_id
   WHERE e.role = ANY(p_roles) AND u.status = 'ACTIVE' AND (p_branch IS NULL OR e.branch_id = p_branch) AND u.id IS DISTINCT FROM auth.uid();
$$;

-- Satu pemicu untuk semua kejadian. Kegagalan notifikasi tidak boleh membatalkan pekerjaan aslinya.
CREATE FUNCTION public._notif_kejadian() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; baru jsonb := to_jsonb(NEW); lama jsonb; nama text;
BEGIN
  IF TG_OP = 'UPDATE' THEN lama := to_jsonb(OLD); ELSE lama := '{}'::jsonb; END IF;
  BEGIN
    IF TG_TABLE_NAME = 'handover_events' THEN
      IF NEW.state::text = 'PENDING_ACK' THEN
        SELECT * INTO s FROM public.shipments WHERE id = NEW.shipment_id;
        PERFORM public._notif_user(NEW.to_user_id, 'Serah terima menunggu Anda', s.resi_no, '/app/serah');
      END IF;
    ELSIF TG_TABLE_NAME = 'manifests' THEN
      IF NEW.pic_user_id IS NOT NULL AND (baru->>'pic_user_id') IS DISTINCT FROM (lama->>'pic_user_id') THEN
        PERFORM public._notif_user(NEW.pic_user_id, 'Manifest diserahkan kepada Anda', coalesce(NEW.code, ''), '/app/manifest/' || NEW.id);
      END IF;
      IF NEW.driver_user_id IS NOT NULL AND (baru->>'driver_user_id') IS DISTINCT FROM (lama->>'driver_user_id') THEN
        PERFORM public._notif_user(NEW.driver_user_id, 'Manifest ditugaskan kepada Anda', coalesce(NEW.code, ''), '/app');
      END IF;
      IF NEW.driver_tujuan_id IS NOT NULL AND (baru->>'driver_tujuan_id') IS DISTINCT FROM (lama->>'driver_tujuan_id') THEN
        PERFORM public._notif_user(NEW.driver_tujuan_id, 'Antar muatan ke gudang', coalesce(NEW.code, ''), '/app');
      END IF;
    ELSIF TG_TABLE_NAME = 'shipments' THEN
      IF NEW.pickup_driver_id IS NOT NULL AND (baru->>'pickup_driver_id') IS DISTINCT FROM (lama->>'pickup_driver_id') THEN
        PERFORM public._notif_user(NEW.pickup_driver_id, 'Jemputan baru untuk Anda', NEW.resi_no, '/app?t=jemput');
      END IF;
      IF TG_OP = 'UPDATE' AND NEW.status::text = 'DELIVERED' AND OLD.status::text <> 'DELIVERED' THEN
        PERFORM public._notif_user(NEW.created_by, 'Barang sudah diterima penerima', NEW.resi_no, '/app/resi/' || NEW.id);
      END IF;
    ELSIF TG_TABLE_NAME = 'pickup_requests' THEN
      IF TG_OP = 'INSERT' THEN
        PERFORM public._notif_peran(ARRAY['CS_SALES'], NULL, 'Pesanan jemput baru', NEW.code || ' · ' || NEW.city, '/app/jemput');
      ELSIF NEW.assigned_to IS NOT NULL AND (baru->>'assigned_to') IS DISTINCT FROM (lama->>'assigned_to') THEN
        PERFORM public._notif_user(NEW.assigned_to, 'Jemputan baru untuk Anda', NEW.code || ' · ' || NEW.city, '/app?t=jemput');
      END IF;
    ELSIF TG_TABLE_NAME = 'driver_intakes' THEN
      PERFORM public._notif_peran(ARRAY['MITRA_POS'], NEW.branch_id, 'Catatan barang dari Driver', NEW.code || ' · buat resinya', '/app/dari-driver');
    ELSIF TG_TABLE_NAME = 'depo_intakes' THEN
      PERFORM public._notif_peran(ARRAY['MITRA_POS'], NEW.branch_id, 'Barang masuk di depo', NEW.code || ' · ' || NEW.qty || ' koli', '/app/dari-depo');
    ELSIF TG_TABLE_NAME = 'shipment_issues' THEN
      SELECT * INTO s FROM public.shipments WHERE id = NEW.shipment_id;
      PERFORM public._notif_peran(ARRAY['MITRA_POS','HUB_MANAGER','KEPALA_CABANG'], s.origin_id, 'Kendala pengiriman baru', s.resi_no || ' · ' || left(NEW.note, 90), '/app/kendala');
      IF s.dest_id IS DISTINCT FROM s.origin_id THEN
        PERFORM public._notif_peran(ARRAY['MITRA_POS','HUB_MANAGER','KEPALA_CABANG'], s.dest_id, 'Kendala pengiriman baru', s.resi_no || ' · ' || left(NEW.note, 90), '/app/kendala');
      END IF;
    ELSIF TG_TABLE_NAME = 'claims' THEN
      PERFORM public._notif_peran(ARRAY['CS_SALES','FINANCE'], NULL, 'Klaim atau keluhan baru', concat_ws(' · ', NEW.code, NEW.resi_no), '/app/klaim');
    ELSIF TG_TABLE_NAME = 'hr_leaves' THEN
      IF TG_OP = 'INSERT' THEN
        SELECT full_name INTO nama FROM public.users WHERE id = NEW.user_id;
        PERFORM public._notif_peran(ARRAY['HRD'], NULL, 'Pengajuan cuti atau izin', coalesce(nama, ''), '/app/pegawai?t=cuti');
      ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
        PERFORM public._notif_user(NEW.user_id, 'Pengajuan cuti Anda sudah diputuskan', 'Buka halaman Akun untuk melihat hasilnya', '/app/akun');
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN RAISE WARNING 'notifikasi gagal (%): %', TG_TABLE_NAME, SQLERRM;
  END;
  RETURN NEW;
END $$;

CREATE TRIGGER notif_serah AFTER INSERT ON public.handover_events FOR EACH ROW EXECUTE FUNCTION public._notif_kejadian();
CREATE TRIGGER notif_manifest AFTER INSERT OR UPDATE OF pic_user_id, driver_user_id, driver_tujuan_id ON public.manifests FOR EACH ROW EXECUTE FUNCTION public._notif_kejadian();
CREATE TRIGGER notif_resi AFTER INSERT OR UPDATE OF pickup_driver_id, status ON public.shipments FOR EACH ROW EXECUTE FUNCTION public._notif_kejadian();
CREATE TRIGGER notif_jemput AFTER INSERT OR UPDATE OF assigned_to ON public.pickup_requests FOR EACH ROW EXECUTE FUNCTION public._notif_kejadian();
CREATE TRIGGER notif_catatan_driver AFTER INSERT ON public.driver_intakes FOR EACH ROW EXECUTE FUNCTION public._notif_kejadian();
CREATE TRIGGER notif_depo AFTER INSERT ON public.depo_intakes FOR EACH ROW EXECUTE FUNCTION public._notif_kejadian();
CREATE TRIGGER notif_kendala AFTER INSERT ON public.shipment_issues FOR EACH ROW EXECUTE FUNCTION public._notif_kejadian();
CREATE TRIGGER notif_klaim AFTER INSERT ON public.claims FOR EACH ROW EXECUTE FUNCTION public._notif_kejadian();
CREATE TRIGGER notif_cuti AFTER INSERT OR UPDATE OF status ON public.hr_leaves FOR EACH ROW EXECUTE FUNCTION public._notif_kejadian();

CREATE FUNCTION public.notif_saya() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT CASE WHEN public.my_role() IS NULL THEN jsonb_build_object('belum', 0, 'daftar', '[]'::jsonb) ELSE jsonb_build_object(
    'belum', (SELECT count(*) FROM public.notif_app WHERE user_id = auth.uid() AND dibaca_at IS NULL),
    'daftar', coalesce((SELECT jsonb_agg(jsonb_build_object('id', n.id, 'judul', n.judul, 'isi', n.isi, 'href', n.href, 'waktu', n.created_at, 'dibaca', n.dibaca_at IS NOT NULL) ORDER BY n.id DESC)
       FROM (SELECT * FROM public.notif_app WHERE user_id = auth.uid() ORDER BY id DESC LIMIT 50) n), '[]'::jsonb)) END;
$$;
CREATE FUNCTION public.notif_tandai_dibaca() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF public.my_role() IS NULL THEN RAISE EXCEPTION 'Tidak diizinkan.'; END IF;
  UPDATE public.notif_app SET dibaca_at = now() WHERE user_id = auth.uid() AND dibaca_at IS NULL;
  DELETE FROM public.notif_app WHERE user_id = auth.uid() AND created_at < now() - interval '90 days';
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public._notif_user(uuid, text, text, text), public._notif_peran(text[], uuid, text, text, text), public._notif_kejadian() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notif_saya(), public.notif_tandai_dibaca() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.notif_saya(), public.notif_tandai_dibaca() TO authenticated;

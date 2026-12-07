-- 101: Peran baru Dispatcher + penugasan penjemputan.
--  * Dispatcher: koordinator armada dan kurir (jadwal jemput, pembagian zona, status armada). Tanpa akses transaksi, resi, dan tagihan.
--  * Kasir dan Dispatcher menugaskan kurir untuk pesanan jemput. Kurir melihat tugasnya sendiri dan melaporkan progres.
--  * Setiap perubahan tercatat di pickup_events (jejak) dan audit_logs.

ALTER TABLE public.employee_profiles DROP CONSTRAINT IF EXISTS employee_profiles_role_chk;
ALTER TABLE public.employee_profiles ADD CONSTRAINT employee_profiles_role_chk CHECK (role IN ('SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DRIVER','WAREHOUSE','CONTAINER_DRIVER','HRD','KONTEN','FINANCE','CS_SALES','MV','MV_MASTER','DEPO','DISPATCHER'));
ALTER TABLE public.staff_invites DROP CONSTRAINT IF EXISTS staff_invites_role_chk;
ALTER TABLE public.staff_invites ADD CONSTRAINT staff_invites_role_chk CHECK (role IN ('SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DRIVER','WAREHOUSE','CONTAINER_DRIVER','HRD','KONTEN','FINANCE','CS_SALES','MV','MV_MASTER','DEPO','DISPATCHER'));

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

-- Akun Dispatcher dibuat Super Admin seperti peran lain (wajib terhubung ke cabang)
SELECT pg_temp.ganti('owner_create_staff',
  '''MV'',''MV_MASTER'',''DEPO'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''',
  '''MV'',''MV_MASTER'',''DEPO'',''DISPATCHER'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''');

SELECT pg_temp.ganti('owner_update_staff',
  '''MV_MASTER'',''OWNER'',''DEPO'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''',
  '''MV_MASTER'',''OWNER'',''DEPO'',''DISPATCHER'') THEN RAISE EXCEPTION ''Peran tidak dikenal.''');
SELECT pg_temp.ganti('owner_update_staff',
  '''MV'',''DEPO'') AND p_branch IS NULL',
  '''MV'',''DEPO'',''DISPATCHER'') AND p_branch IS NULL');

-- Pesanan jemput: penugasan
ALTER TABLE public.pickup_requests DROP CONSTRAINT IF EXISTS pickup_requests_status_check;
ALTER TABLE public.pickup_requests ADD CONSTRAINT pickup_requests_status_check CHECK (status IN ('BARU','DIHUBUNGI','DIJADWALKAN','DITUGASKAN','DIJEMPUT','SELESAI','BATAL'));
ALTER TABLE public.pickup_requests ADD COLUMN IF NOT EXISTS assigned_to uuid REFERENCES public.users(id);
ALTER TABLE public.pickup_requests ADD COLUMN IF NOT EXISTS assigned_by uuid REFERENCES public.users(id);
ALTER TABLE public.pickup_requests ADD COLUMN IF NOT EXISTS assigned_at timestamptz;
ALTER TABLE public.pickup_requests ADD COLUMN IF NOT EXISTS picked_up_at timestamptz;
ALTER TABLE public.pickup_requests ADD COLUMN IF NOT EXISTS zone text;
CREATE INDEX IF NOT EXISTS pickup_requests_assigned ON public.pickup_requests(assigned_to, status);
CREATE INDEX IF NOT EXISTS pickup_requests_assigned_by ON public.pickup_requests(assigned_by);

CREATE TABLE IF NOT EXISTS public.pickup_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pickup_id uuid NOT NULL REFERENCES public.pickup_requests(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES public.users(id),
  actor_role text,
  kind text NOT NULL,
  courier_id uuid REFERENCES public.users(id),
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pickup_events_pickup ON public.pickup_events(pickup_id, created_at);
CREATE INDEX IF NOT EXISTS pickup_events_actor ON public.pickup_events(actor_id);
CREATE INDEX IF NOT EXISTS pickup_events_courier ON public.pickup_events(courier_id);
ALTER TABLE public.pickup_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.pickup_events FROM PUBLIC, anon, authenticated;

-- Daftar pesanan jemput (Kasir, Dispatcher, CS, Kepala gudang, Super Admin, Pemilik)
CREATE OR REPLACE FUNCTION public.staff_pickups(p_status text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DEPO','CS_SALES','DISPATCHER']);
  RETURN jsonb_build_object(
    'counts', (SELECT coalesce(jsonb_object_agg(status, n), '{}'::jsonb) FROM (SELECT status, count(*) n FROM public.pickup_requests GROUP BY status) c),
    'items', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."createdAt" DESC) FROM (
      SELECT p.id, p.code, p.name, p.phone, p.city, p.address, p.destination, p.service, p.item_desc AS "itemDesc", p.weight_kg AS "weightKg", p.pickup_date AS "pickupDate",
             p.note, p.intake, p.status, p.admin_note AS "adminNote", p.created_at AS "createdAt", p.zone,
             p.assigned_to AS "kurirId", (SELECT u.full_name FROM public.users u WHERE u.id = p.assigned_to) AS "kurir", p.assigned_at AS "ditugaskanAt", p.picked_up_at AS "dijemputAt",
             (p.status NOT IN ('SELESAI','BATAL','DIJEMPUT') AND p.pickup_date IS NOT NULL AND p.pickup_date < (now() AT TIME ZONE 'Asia/Makassar')::date) AS "terlewat",
             (p.status IN ('BARU','DIHUBUNGI','DIJADWALKAN') AND p.assigned_to IS NULL) AS "belumDitugaskan"
      FROM public.pickup_requests p WHERE p_status IS NULL OR p.status = p_status ORDER BY p.created_at DESC LIMIT 300) x), '[]'::jsonb));
END $$;

SELECT pg_temp.ganti('staff_pickup_set',
  'require_role(ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''MITRA_POS'',''DEPO'',''CS_SALES''])',
  'require_role(ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''MITRA_POS'',''DEPO'',''CS_SALES'',''DISPATCHER''])');

-- Daftar kurir dan status armada: ON_DUTY bila punya tugas jemput atau barang yang sedang diantar, selain itu IDLE
CREATE OR REPLACE FUNCTION public.staff_fleet() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r text; b uuid := public.my_branch(); sem boolean;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','DISPATCHER']);
  sem := r IN ('SUPER_ADMIN','OWNER');
  RETURN jsonb_build_object(
    'kurir', coalesce((SELECT jsonb_agg(to_jsonb(k) ORDER BY k."tugas" DESC, k.nama) FROM (
      SELECT e.user_id AS id, u.full_name AS nama, bp.city AS cabang,
             (SELECT count(*) FROM public.pickup_requests p WHERE p.assigned_to = e.user_id AND p.status = 'DITUGASKAN') AS "tugas",
             (SELECT count(*) FROM public.shipments s WHERE s.current_holder_user_id = e.user_id AND s.status = 'OUT_FOR_DELIVERY') AS "antar",
             (SELECT max(ev.created_at) FROM public.pickup_events ev WHERE ev.courier_id = e.user_id) AS "terakhir",
             CASE WHEN EXISTS (SELECT 1 FROM public.pickup_requests p WHERE p.assigned_to = e.user_id AND p.status = 'DITUGASKAN')
                    OR EXISTS (SELECT 1 FROM public.shipments s WHERE s.current_holder_user_id = e.user_id AND s.status = 'OUT_FOR_DELIVERY')
                  THEN 'ON_DUTY' ELSE 'IDLE' END AS "status"
      FROM public.employee_profiles e JOIN public.users u ON u.id = e.user_id LEFT JOIN public.branches_partners bp ON bp.id = e.branch_id
      WHERE e.role = 'DRIVER' AND (sem OR e.branch_id = b)) k), '[]'::jsonb),
    'belumDitugaskan', (SELECT count(*) FROM public.pickup_requests WHERE status IN ('BARU','DIHUBUNGI','DIJADWALKAN') AND assigned_to IS NULL),
    'terlewat', (SELECT count(*) FROM public.pickup_requests WHERE status NOT IN ('SELESAI','BATAL','DIJEMPUT') AND pickup_date IS NOT NULL AND pickup_date < (now() AT TIME ZONE 'Asia/Makassar')::date));
END $$;

-- Tugaskan (atau pindahkan) kurir untuk satu pesanan jemput
CREATE OR REPLACE FUNCTION public.staff_pickup_assign(p_id uuid, p_courier uuid, p_date date DEFAULT NULL, p_zone text DEFAULT NULL, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r text; b uuid := public.my_branch(); p public.pickup_requests; cb uuid; crole text; z text := nullif(trim(coalesce(p_zone, '')), '');
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','MITRA_POS','DISPATCHER']);
  IF length(coalesce(p_note, '')) > 300 OR coalesce(length(z), 0) > 60 THEN RAISE EXCEPTION 'Catatan atau zona terlalu panjang.'; END IF;
  SELECT * INTO p FROM public.pickup_requests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Pesanan jemput tidak ditemukan.'; END IF;
  IF p.status IN ('SELESAI','BATAL','DIJEMPUT') THEN RAISE EXCEPTION 'Pesanan ini sudah selesai, dibatalkan, atau barangnya sudah diambil.'; END IF;
  SELECT e.role, e.branch_id INTO crole, cb FROM public.employee_profiles e WHERE e.user_id = p_courier;
  IF crole IS DISTINCT FROM 'DRIVER' THEN RAISE EXCEPTION 'Pilih akun kurir.'; END IF;
  IF r <> 'SUPER_ADMIN' AND cb IS DISTINCT FROM b THEN RAISE EXCEPTION 'Kurir ini bukan dari cabang Anda.'; END IF;
  UPDATE public.pickup_requests SET assigned_to = p_courier, assigned_by = auth.uid(), assigned_at = now(), status = 'DITUGASKAN',
         pickup_date = coalesce(p_date, pickup_date), zone = coalesce(z, zone), admin_note = coalesce(nullif(trim(coalesce(p_note, '')), ''), admin_note),
         handled_by = auth.uid(), updated_at = now() WHERE id = p_id;
  INSERT INTO public.pickup_events(pickup_id, actor_id, actor_role, kind, courier_id, note) VALUES (p_id, auth.uid(), r, CASE WHEN p.assigned_to IS NULL THEN 'DITUGASKAN' ELSE 'DIPINDAHKAN' END, p_courier, nullif(trim(coalesce(p_note, '')), ''));
  PERFORM public.log_audit('pickup_assign', 'pickup_requests', p_id, jsonb_build_object('kurir', p.assigned_to, 'status', p.status), jsonb_build_object('kurir', p_courier, 'status', 'DITUGASKAN', 'tanggal', p_date, 'zona', z));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Batalkan penugasan (kembali ke antrean)
CREATE OR REPLACE FUNCTION public.staff_pickup_unassign(p_id uuid, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r text; p public.pickup_requests;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','MITRA_POS','DISPATCHER']);
  SELECT * INTO p FROM public.pickup_requests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Pesanan jemput tidak ditemukan.'; END IF;
  IF p.status <> 'DITUGASKAN' THEN RAISE EXCEPTION 'Pesanan ini tidak sedang ditugaskan.'; END IF;
  UPDATE public.pickup_requests SET assigned_to = NULL, status = 'DIJADWALKAN', updated_at = now() WHERE id = p_id;
  INSERT INTO public.pickup_events(pickup_id, actor_id, actor_role, kind, courier_id, note) VALUES (p_id, auth.uid(), r, 'DIBATALKAN_TUGAS', p.assigned_to, nullif(trim(coalesce(p_note, '')), ''));
  PERFORM public.log_audit('pickup_unassign', 'pickup_requests', p_id, jsonb_build_object('kurir', p.assigned_to), NULL);
  RETURN jsonb_build_object('ok', true);
END $$;

-- Tugas jemput milik kurir yang sedang masuk
CREATE OR REPLACE FUNCTION public.staff_my_pickups() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM public.require_role(ARRAY['DRIVER']);
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."tanggal" NULLS LAST, x."ditugaskanAt") FROM (
    SELECT p.id, p.code, p.name, p.phone, p.city, p.address, p.destination, p.service, p.item_desc AS "barang", p.weight_kg AS "beratKg", p.pickup_date AS "tanggal",
           p.note, p.admin_note AS "catatan", p.zone, p.assigned_at AS "ditugaskanAt"
    FROM public.pickup_requests p WHERE p.assigned_to = auth.uid() AND p.status = 'DITUGASKAN') x), '[]'::jsonb);
END $$;

-- Kurir melaporkan hasil: DIJEMPUT (barang sudah diambil) atau GAGAL (dikembalikan ke antrean dengan alasan)
CREATE OR REPLACE FUNCTION public.staff_pickup_progress(p_id uuid, p_action text, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE p public.pickup_requests; n text := nullif(trim(coalesce(p_note, '')), '');
BEGIN
  PERFORM public.require_role(ARRAY['DRIVER']);
  IF p_action NOT IN ('DIJEMPUT','GAGAL') THEN RAISE EXCEPTION 'Aksi tidak dikenal.'; END IF;
  IF length(coalesce(p_note, '')) > 300 THEN RAISE EXCEPTION 'Catatan terlalu panjang.'; END IF;
  IF p_action = 'GAGAL' AND coalesce(length(n), 0) < 3 THEN RAISE EXCEPTION 'Tulis alasan gagal jemput (minimal 3 huruf).'; END IF;
  SELECT * INTO p FROM public.pickup_requests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR p.assigned_to IS DISTINCT FROM auth.uid() OR p.status <> 'DITUGASKAN' THEN RAISE EXCEPTION 'Tugas ini bukan milik Anda atau sudah berubah.'; END IF;
  IF p_action = 'DIJEMPUT' THEN
    UPDATE public.pickup_requests SET status = 'DIJEMPUT', picked_up_at = now(), updated_at = now() WHERE id = p_id;
  ELSE
    UPDATE public.pickup_requests SET status = 'BARU', assigned_to = NULL, admin_note = coalesce(n, admin_note), updated_at = now() WHERE id = p_id;
  END IF;
  INSERT INTO public.pickup_events(pickup_id, actor_id, actor_role, kind, courier_id, note) VALUES (p_id, auth.uid(), 'DRIVER', p_action, auth.uid(), n);
  PERFORM public.log_audit('pickup_progress', 'pickup_requests', p_id, jsonb_build_object('status', p.status), jsonb_build_object('aksi', p_action));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Jejak satu pesanan jemput
CREATE OR REPLACE FUNCTION public.staff_pickup_events(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','HUB_MANAGER','MITRA_POS','CS_SALES','DISPATCHER']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('at', e.created_at, 'oleh', u.full_name, 'peran', e.actor_role, 'jenis', e.kind, 'kurir', k.full_name, 'catatan', e.note) ORDER BY e.created_at)
    FROM public.pickup_events e LEFT JOIN public.users u ON u.id = e.actor_id LEFT JOIN public.users k ON k.id = e.courier_id WHERE e.pickup_id = p_id), '[]'::jsonb);
END $$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['staff_fleet()', 'staff_pickup_assign(uuid,uuid,date,text,text)', 'staff_pickup_unassign(uuid,text)', 'staff_my_pickups()', 'staff_pickup_progress(uuid,text,text)', 'staff_pickup_events(uuid)', 'staff_pickups(text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;

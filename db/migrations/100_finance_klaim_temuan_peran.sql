-- 100: Temuan audit peran + Finance mengelola klaim ganti rugi.
--  * Finance boleh melihat, memverifikasi, menyetujui, dan menandai dibayar klaim (CS tetap hanya mengusulkan).
--  * Klaim punya nilai disetujui, status Disetujui dan Dibayar, dan jejak perubahan (claim_events).
--  * MV dan MV Master boleh mencari resi (terbatas pada resi yang boleh mereka lihat).
--  * Admin depo boleh melapor kendala pengiriman.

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

-- 1. MV mencari resi
SELECT pg_temp.ganti('staff_search',
  'require_role(ARRAY[''SUPER_ADMIN'',''OWNER'',''HUB_MANAGER'',''MITRA_POS'',''DEPO'',''DRIVER'',''WAREHOUSE'',''CONTAINER_DRIVER'',''FINANCE'',''CS_SALES''])',
  'require_role(ARRAY[''SUPER_ADMIN'',''OWNER'',''HUB_MANAGER'',''MITRA_POS'',''DEPO'',''DRIVER'',''WAREHOUSE'',''CONTAINER_DRIVER'',''FINANCE'',''CS_SALES'',''MV'',''MV_MASTER''])');
SELECT pg_temp.ganti('staff_search',
  'OR (r IN (''DRIVER'',''CONTAINER_DRIVER'') AND s.current_holder_user_id = me))',
  'OR (r IN (''DRIVER'',''CONTAINER_DRIVER'') AND s.current_holder_user_id = me)
        OR (r IN (''MV'',''MV_MASTER'') AND public.can_see(s.id)))');

-- 2. Admin depo melapor kendala
SELECT pg_temp.ganti('issue_open',
  'require_role(ARRAY[''HUB_MANAGER'',''WAREHOUSE'',''DRIVER'',''CONTAINER_DRIVER''])',
  'require_role(ARRAY[''HUB_MANAGER'',''WAREHOUSE'',''DRIVER'',''CONTAINER_DRIVER'',''DEPO''])');

-- 3. Klaim ganti rugi: status, nilai disetujui, jejak
ALTER TABLE public.claims DROP CONSTRAINT IF EXISTS claims_status_check;
ALTER TABLE public.claims ADD CONSTRAINT claims_status_check CHECK (status IN ('BARU','DIPROSES','MENUNGGU_BUKTI','DISETUJUI','DIBAYAR','SELESAI','DITOLAK'));
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS approved_amount bigint CHECK (approved_amount IS NULL OR approved_amount >= 0);
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS decided_by uuid REFERENCES public.users(id);
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS decided_at timestamptz;

CREATE TABLE IF NOT EXISTS public.claim_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id uuid NOT NULL REFERENCES public.claims(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES public.users(id),
  actor_role text,
  from_status text,
  to_status text NOT NULL,
  amount bigint,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS claim_events_claim ON public.claim_events(claim_id, created_at);
CREATE INDEX IF NOT EXISTS claim_events_actor ON public.claim_events(actor_id);
ALTER TABLE public.claim_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.claim_events FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.staff_claims(p_status text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','CS_SALES','FINANCE']);
  RETURN jsonb_build_object(
    'counts', (SELECT coalesce(jsonb_object_agg(status, n), '{}'::jsonb) FROM (SELECT status, count(*) n FROM public.claims GROUP BY status) c),
    'items', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."createdAt" DESC) FROM (
      SELECT k.id, k.code, k.resi_no AS "resiNo", k.shipment_id AS "shipmentId", (k.shipment_id IS NOT NULL) AS "resiDikenal", k.kind, k.name, k.phone, k.description,
             k.proposed_amount AS "usulan", k.proposed_note AS "usulanCatatan", k.status, k.resolution, k.admin_note AS "adminNote",
             k.approved_amount AS "disetujui", k.decided_at AS "diputusAt", k.created_at AS "createdAt",
             coalesce((SELECT jsonb_agg(jsonb_build_object('at', e.created_at, 'oleh', u.full_name, 'peran', e.actor_role, 'dari', e.from_status, 'ke', e.to_status, 'nilai', e.amount, 'catatan', e.note) ORDER BY e.created_at)
                       FROM public.claim_events e LEFT JOIN public.users u ON u.id = e.actor_id WHERE e.claim_id = k.id), '[]'::jsonb) AS "jejak"
      FROM public.claims k WHERE p_status IS NULL OR k.status = p_status ORDER BY k.created_at DESC LIMIT 300) x), '[]'::jsonb));
END $$;

DROP FUNCTION IF EXISTS public.staff_claim_set(uuid, text, text, text);
CREATE OR REPLACE FUNCTION public.staff_claim_set(p_id uuid, p_status text, p_resolution text DEFAULT NULL, p_note text DEFAULT NULL, p_amount bigint DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE c public.claims; r text;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','FINANCE']);
  IF p_status NOT IN ('BARU','DIPROSES','MENUNGGU_BUKTI','DISETUJUI','DIBAYAR','SELESAI','DITOLAK') THEN RAISE EXCEPTION 'Status tidak dikenal.'; END IF;
  IF length(coalesce(p_resolution, '')) > 600 OR length(coalesce(p_note, '')) > 500 THEN RAISE EXCEPTION 'Catatan terlalu panjang.'; END IF;
  IF p_amount IS NOT NULL AND (p_amount < 0 OR p_amount > 1000000000) THEN RAISE EXCEPTION 'Nilai ganti rugi tidak masuk akal.'; END IF;
  SELECT * INTO c FROM public.claims WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Data tidak ditemukan.'; END IF;
  IF p_status IN ('DISETUJUI','DIBAYAR') AND coalesce(p_amount, c.approved_amount) IS NULL THEN RAISE EXCEPTION 'Isi nilai ganti rugi yang disetujui.'; END IF;
  IF p_status = 'DIBAYAR' AND c.status NOT IN ('DISETUJUI','DIBAYAR') THEN RAISE EXCEPTION 'Klaim harus disetujui dulu sebelum ditandai dibayar.'; END IF;
  UPDATE public.claims SET status = p_status, resolution = coalesce(p_resolution, resolution), admin_note = coalesce(p_note, admin_note),
         approved_amount = coalesce(p_amount, approved_amount),
         decided_by = CASE WHEN p_status IN ('DISETUJUI','DIBAYAR','SELESAI','DITOLAK') THEN auth.uid() ELSE decided_by END,
         decided_at = CASE WHEN p_status IN ('DISETUJUI','DIBAYAR','SELESAI','DITOLAK') THEN now() ELSE decided_at END,
         updated_at = now() WHERE id = p_id;
  IF c.status IS DISTINCT FROM p_status OR p_amount IS NOT NULL OR p_note IS NOT NULL THEN
    INSERT INTO public.claim_events(claim_id, actor_id, actor_role, from_status, to_status, amount, note)
    VALUES (p_id, auth.uid(), r, c.status, p_status, coalesce(p_amount, c.approved_amount), nullif(trim(coalesce(p_note, p_resolution, '')), ''));
  END IF;
  PERFORM public.log_audit('claim_set', 'claims', p_id, jsonb_build_object('status', c.status, 'disetujui', c.approved_amount), jsonb_build_object('status', p_status, 'disetujui', coalesce(p_amount, c.approved_amount)));
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.staff_claim_set(uuid, text, text, text, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.staff_claim_set(uuid, text, text, text, bigint) TO authenticated;
REVOKE ALL ON FUNCTION public.staff_claims(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.staff_claims(text) TO authenticated;

-- CS tetap hanya mengusulkan; riwayat usulan CS ikut tercatat di jejak
SELECT pg_temp.ganti('claim_propose',
  'PERFORM public.log_audit(''claim_propose''',
  'INSERT INTO public.claim_events(claim_id, actor_id, actor_role, from_status, to_status, amount, note) VALUES (p_id, auth.uid(), ''CS_SALES'', c.status, p_status, p_amount, nullif(trim(coalesce(p_note, '''')), ''''));
  PERFORM public.log_audit(''claim_propose''');
SELECT pg_temp.ganti('claim_propose',
  'IF c.status IN (''SELESAI'',''DITOLAK'') THEN',
  'IF c.status IN (''DISETUJUI'',''DIBAYAR'',''SELESAI'',''DITOLAK'') THEN');

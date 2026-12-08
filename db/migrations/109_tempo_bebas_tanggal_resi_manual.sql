-- 109: (1) Hitung mundur jatuh tempo PKS bebas diatur (tidak harus 30 hari); (2) Kasir boleh mengisi tanggal resi manual.
--  * companies.top_days: bebas 0..365 hari (sebelumnya hanya 0,7,14,30).
--  * pks_billing.tempo_days: lama hitung mundur per resi. Awal = tempo mitra (top_days) bila diisi, selain itu 30. Finance boleh mengubahnya per resi.
--  * invoice_issue memakai tempo_days itu (bukan angka 30 tetap).
--  * resi_set_tanggal: Kasir cabang asal (atau Super Admin) menyetel tanggal resi ke tanggal lampau (barang menyusul, alamat belum diketahui).

DO $$
DECLARE c text;
BEGIN
  FOR c IN SELECT con.conname FROM pg_constraint con WHERE con.conrelid = 'public.companies'::regclass AND con.contype = 'c' AND pg_get_constraintdef(con.oid) ILIKE '%top_days%' LOOP
    EXECUTE format('ALTER TABLE public.companies DROP CONSTRAINT %I', c);
  END LOOP;
  ALTER TABLE public.companies ADD CONSTRAINT companies_top_days_check CHECK (top_days >= 0 AND top_days <= 365);
END $$;

ALTER TABLE public.pks_billing ADD COLUMN IF NOT EXISTS tempo_days int NOT NULL DEFAULT 30 CHECK (tempo_days >= 0 AND tempo_days <= 365);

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

-- Mulai hitung mundur dengan tempo mitra (atau 30 bila belum diatur)
CREATE OR REPLACE FUNCTION public._pks_mulai(p_shipment uuid, p_source text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; tgl date := (now() AT TIME ZONE 'Asia/Makassar')::date; hari int;
BEGIN
  SELECT * INTO s FROM public.shipments WHERE id = p_shipment;
  IF NOT FOUND OR s.company_id IS NULL THEN RETURN; END IF;
  SELECT coalesce(nullif(top_days, 0), 30) INTO hari FROM public.companies WHERE id = s.company_id;
  INSERT INTO public.pks_billing(shipment_id, company_id, sj_source, tempo_days, due_date) VALUES (p_shipment, s.company_id, p_source, hari, tgl + hari) ON CONFLICT (shipment_id) DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public._pks_mulai(uuid, text) FROM PUBLIC, anon, authenticated;

SELECT pg_temp.ganti('invoice_issue', 'tdays := coalesce(p_due_days, 30);', 'tdays := coalesce(p_due_days, (SELECT b0.tempo_days FROM public.pks_billing b0 WHERE b0.shipment_id = p_shipment), 30);');
SELECT pg_temp.ganti('invoice_issue', '(b.due_date - 30) + tdays', '(b.due_date - b.tempo_days) + tdays');

-- Finance mengubah lama hitung mundur satu resi PKS (selama invoice belum terbit)
CREATE OR REPLACE FUNCTION public.pks_set_tempo(p_shipment uuid, p_days int) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b public.pks_billing; baru date;
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE','SUPER_ADMIN']);
  IF p_days IS NULL OR p_days < 0 OR p_days > 365 THEN RAISE EXCEPTION 'Lama hitung mundur harus 0 sampai 365 hari.'; END IF;
  SELECT * INTO b FROM public.pks_billing WHERE shipment_id = p_shipment FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Hitung mundur resi ini belum dimulai.'; END IF;
  IF b.invoice_id IS NOT NULL THEN RAISE EXCEPTION 'Invoice sudah terbit. Ubah lama tempo dari halaman tagihan.'; END IF;
  baru := (b.due_date - b.tempo_days) + p_days;
  UPDATE public.pks_billing SET tempo_days = p_days, due_date = baru WHERE shipment_id = p_shipment;
  PERFORM public.log_audit('pks_set_tempo', 'pks_billing', p_shipment, jsonb_build_object('hari', b.tempo_days), jsonb_build_object('hari', p_days, 'jatuhTempo', baru));
  RETURN jsonb_build_object('tempoDays', p_days, 'dueDate', baru);
END $$;
REVOKE ALL ON FUNCTION public.pks_set_tempo(uuid, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pks_set_tempo(uuid, int) TO authenticated;

-- Antrean Finance memuat tempoDays
SELECT pg_temp.ganti('pks_antrean', 'b.due_date AS "jatuhTempo",', 'b.due_date AS "jatuhTempo", b.tempo_days AS "tempoDays",');

-- Kasir menyetel tanggal resi (hanya ke masa lalu, maksimal 365 hari, tidak untuk resi batal)
CREATE OR REPLACE FUNCTION public.resi_set_tanggal(p_id uuid, p_tanggal date) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; hari_ini date := (now() AT TIME ZONE 'Asia/Makassar')::date; baru timestamptz;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS','SUPER_ADMIN']);
  SELECT * INTO s FROM public.shipments WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
  IF public.my_role() = 'MITRA_POS' AND s.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Resi bukan dari cabang Anda.'; END IF;
  IF s.status = 'CANCELLED' THEN RAISE EXCEPTION 'Resi sudah dibatalkan.'; END IF;
  IF p_tanggal IS NULL THEN RAISE EXCEPTION 'Isi tanggal resi.'; END IF;
  IF p_tanggal > hari_ini THEN RAISE EXCEPTION 'Tanggal resi tidak boleh di masa depan.'; END IF;
  IF p_tanggal < hari_ini - 365 THEN RAISE EXCEPTION 'Tanggal resi tidak boleh lebih dari 365 hari ke belakang.'; END IF;
  -- tanggal manual + jam pembuatan sebenarnya (zona Makassar)
  baru := ((p_tanggal::text || ' ' || to_char(s.created_at AT TIME ZONE 'Asia/Makassar', 'HH24:MI:SS'))::timestamp) AT TIME ZONE 'Asia/Makassar';
  UPDATE public.shipments SET created_at = baru, extra = coalesce(extra, '{}'::jsonb) || jsonb_build_object('tanggalManual', true, 'dibuatAsli', s.created_at) WHERE id = p_id;
  PERFORM public.log_audit('resi_set_tanggal', 'shipments', p_id, jsonb_build_object('tanggal', s.created_at), jsonb_build_object('tanggal', baru, 'resi', s.resi_no));
  RETURN jsonb_build_object('ok', true, 'tanggal', baru);
END $$;
REVOKE ALL ON FUNCTION public.resi_set_tanggal(uuid, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resi_set_tanggal(uuid, date) TO authenticated;

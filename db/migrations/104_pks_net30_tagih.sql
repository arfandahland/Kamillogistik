-- 104: Mitra PKS siklus 30 hari dan penagihan WhatsApp oleh Finance Pusat.
--  * Hitung mundur 30 hari mulai saat Surat Jalan kembali terkonfirmasi di sistem (diterima Kasir, MV, atau diserahkan ke Finance),
--    atau saat resi tanpa surat jalan kembali selesai diantar. Tanggal itu menjadi dasar jatuh tempo invoice.
--  * Antrean "Siap terbit invoice" untuk Finance Pusat (pks_antrean).
--  * Daftar invoice memuat nama mitra, PIC, nomor surat jalan, dan rekening pusat untuk pesan tagihan WhatsApp.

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

CREATE TABLE IF NOT EXISTS public.pks_billing (
  shipment_id uuid PRIMARY KEY REFERENCES public.shipments(id),
  company_id uuid NOT NULL REFERENCES public.companies(id),
  sj_confirmed_at timestamptz NOT NULL DEFAULT now(),
  sj_source text NOT NULL CHECK (sj_source IN ('SJ_KASIR','SJ_MV','SJ_FINANCE','TANPA_SJ')),
  due_date date NOT NULL,
  invoice_id uuid REFERENCES public.invoices(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pks_billing_company ON public.pks_billing(company_id, due_date);
CREATE INDEX IF NOT EXISTS pks_billing_invoice ON public.pks_billing(invoice_id);
ALTER TABLE public.pks_billing ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.pks_billing FROM PUBLIC, anon, authenticated;

-- Mulai hitung mundur 30 hari (hanya sekali per resi PKS)
CREATE OR REPLACE FUNCTION public._pks_mulai(p_shipment uuid, p_source text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; tgl date := (now() AT TIME ZONE 'Asia/Makassar')::date;
BEGIN
  SELECT * INTO s FROM public.shipments WHERE id = p_shipment;
  IF NOT FOUND OR s.company_id IS NULL THEN RETURN; END IF;
  INSERT INTO public.pks_billing(shipment_id, company_id, sj_source, due_date) VALUES (p_shipment, s.company_id, p_source, tgl + 30) ON CONFLICT (shipment_id) DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public._pks_mulai(uuid, text) FROM PUBLIC, anon, authenticated;

-- Surat jalan kembali dari alur MV: diterima MV atau diserahkan ke Finance
CREATE OR REPLACE FUNCTION public._pks_dari_sj() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.status = 'DITERIMA_MV' AND OLD.status IS DISTINCT FROM NEW.status THEN PERFORM public._pks_mulai(NEW.shipment_id, 'SJ_MV');
  ELSIF NEW.status = 'DISERAHKAN_FINANCE' AND OLD.status IS DISTINCT FROM NEW.status THEN PERFORM public._pks_mulai(NEW.shipment_id, 'SJ_FINANCE'); END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._pks_dari_sj() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS pks_dari_sj ON public.sj_returns;
CREATE TRIGGER pks_dari_sj AFTER UPDATE OF status ON public.sj_returns FOR EACH ROW EXECUTE FUNCTION public._pks_dari_sj();

-- Resi PKS yang tidak perlu surat jalan kembali: hitung mundur mulai saat barang diterima
CREATE OR REPLACE FUNCTION public._pks_dari_terima() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.status = 'DELIVERED' AND OLD.status IS DISTINCT FROM 'DELIVERED' AND NEW.company_id IS NOT NULL AND coalesce(NEW.extra->>'suratJalanKembali', 'false') <> 'true' THEN
    PERFORM public._pks_mulai(NEW.id, 'TANPA_SJ');
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._pks_dari_terima() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS pks_dari_terima ON public.shipments;
CREATE TRIGGER pks_dari_terima AFTER UPDATE OF status ON public.shipments FOR EACH ROW EXECUTE FUNCTION public._pks_dari_terima();

-- Jatuh tempo invoice PKS mengikuti hitung mundur 30 hari (atau tempo yang diisi Finance)
SELECT pg_temp.ganti('invoice_issue',
  'ELSE rule := ''TEMPO''; tdays := coalesce(p_due_days, nullif(topd, 0), 14); due := NULL; END IF;',
  'ELSE rule := ''TEMPO''; tdays := coalesce(p_due_days, 30);
    SELECT (b.due_date - 30) + tdays INTO due FROM public.pks_billing b WHERE b.shipment_id = p_shipment; END IF;');
SELECT pg_temp.ganti('invoice_issue',
  'UPDATE public.invoices SET billing_rule = rule, tempo_days = tdays WHERE id = inv;',
  'UPDATE public.invoices SET billing_rule = rule, tempo_days = tdays WHERE id = inv;
  UPDATE public.pks_billing SET invoice_id = inv WHERE shipment_id = p_shipment;');

-- Antrean Finance Pusat: resi PKS yang siap diterbitkan invoicenya
CREATE OR REPLACE FUNCTION public.pks_antrean() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE today date := (now() AT TIME ZONE 'Asia/Makassar')::date;
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE','SUPER_ADMIN','OWNER']);
  RETURN jsonb_build_object(
    'siap', coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x."jatuhTempo") FROM (
      SELECT s.id, s.resi_no AS "resiNo", c.name AS mitra, c.contact_name AS pic, c.phone AS "hpPic", o.city AS asal, d.city AS tujuan,
             b.sj_source AS "sumber", b.sj_confirmed_at AS "sjAt", b.due_date AS "jatuhTempo", (b.due_date - today) AS "sisaHari",
             (SELECT r.number FROM public.sj_returns j JOIN public.sj_receipts r ON r.id = j.receive_receipt WHERE j.shipment_id = s.id) AS "sjNo"
      FROM public.pks_billing b JOIN public.shipments s ON s.id = b.shipment_id JOIN public.companies c ON c.id = b.company_id
      JOIN public.branches_partners o ON o.id = s.origin_id JOIN public.branches_partners d ON d.id = s.dest_id
      WHERE NOT EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status <> 'VOID') AND s.status <> 'CANCELLED' LIMIT 300) x), '[]'::jsonb),
    'menunggu', coalesce((SELECT jsonb_agg(to_jsonb(y) ORDER BY y."tiba") FROM (
      SELECT s.id, s.resi_no AS "resiNo", c.name AS mitra, d.city AS tujuan, s.status,
             (SELECT max(t.server_ts) FROM public.tracking_logs t WHERE t.shipment_id = s.id AND t.status = 'DELIVERED') AS "tiba"
      FROM public.shipments s JOIN public.companies c ON c.id = s.company_id JOIN public.branches_partners d ON d.id = s.dest_id
      WHERE s.company_id IS NOT NULL AND s.status = 'DELIVERED' AND coalesce(s.extra->>'suratJalanKembali', 'false') = 'true'
        AND NOT EXISTS (SELECT 1 FROM public.pks_billing b WHERE b.shipment_id = s.id) LIMIT 300) y), '[]'::jsonb));
END $$;

-- Rekening pusat untuk pesan tagihan
CREATE OR REPLACE FUNCTION public.finance_rekening() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM public.require_role(ARRAY['FINANCE','SUPER_ADMIN']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('bank', bank_name, 'noRek', account_no, 'atasNama', account_name) ORDER BY sort, bank_name) FROM public.bank_accounts WHERE active), '[]'::jsonb);
END $$;

-- Daftar invoice: tambah data mitra untuk tombol Tagih via WhatsApp
SELECT pg_temp.ganti('staff_list_invoices', '''createdAt'', i.created_at,',
  '''createdAt'', i.created_at, ''mitra'', (SELECT c.name FROM public.companies c WHERE c.id = i.company_id), ''pic'', (SELECT c.contact_name FROM public.companies c WHERE c.id = i.company_id), ''hpPic'', (SELECT c.phone FROM public.companies c WHERE c.id = i.company_id),
    ''sjNo'', (SELECT r.number FROM public.sj_returns j JOIN public.sj_receipts r ON r.id = j.receive_receipt WHERE j.shipment_id = i.shipment_id), ''hpPengirim'', s.sender_phone,');

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['pks_antrean()', 'finance_rekening()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;

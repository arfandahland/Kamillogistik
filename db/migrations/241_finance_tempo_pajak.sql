-- 241: Permintaan Finance Pusat (28 Des 2026). Tempo per pelanggan beserta titik mulainya, NPWP dan PPh 23,
-- nomor faktur pajak, dan rekap penjualan untuk akuntan.
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS npwp text;
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS potong_pph23 boolean NOT NULL DEFAULT false;
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS tempo_mulai text CHECK (tempo_mulai IN ('RESI','SJ','INVOICE'));
ALTER TABLE public.invoices ADD COLUMN IF NOT EXISTS tempo_mulai text;
ALTER TABLE public.invoices ADD COLUMN IF NOT EXISTS diterima_pelanggan date;

CREATE TABLE IF NOT EXISTS public.pajak_dokumen (
  shipment_id uuid PRIMARY KEY REFERENCES public.shipments(id) ON DELETE CASCADE,
  faktur_no text,
  pph23 bigint CHECK (pph23 IS NULL OR pph23 >= 0),
  diubah_by uuid REFERENCES public.users(id),
  diubah_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.pajak_dokumen ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.pajak_dokumen FROM PUBLIC, anon, authenticated;

-- Jatuh tempo mengikuti titik mulai pelanggan. Tanpa pengaturan, perilaku lama tetap berlaku.
CREATE OR REPLACE FUNCTION public._invoice_tempo_mulai() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m text; awal date; terbit date := (NEW.created_at AT TIME ZONE 'Asia/Makassar')::date;
BEGIN
  IF NEW.due_date IS NULL OR NEW.tempo_days IS NULL THEN RETURN NEW; END IF;
  SELECT c.tempo_mulai INTO m FROM public.companies c WHERE c.id = NEW.company_id;
  IF m IS NULL THEN RETURN NEW; END IF;
  awal := CASE m
    WHEN 'RESI' THEN (SELECT (s.created_at AT TIME ZONE 'Asia/Makassar')::date FROM public.shipments s WHERE s.id = NEW.shipment_id)
    WHEN 'SJ' THEN coalesce((SELECT b.due_date - b.tempo_days FROM public.pks_billing b WHERE b.shipment_id = NEW.shipment_id),
                            (SELECT min((h.received_at AT TIME ZONE 'Asia/Makassar')::date) FROM public.doc_handovers h WHERE h.shipment_id = NEW.shipment_id AND h.kind = 'SJ_KEMBALI'))
    ELSE NEW.diterima_pelanggan END;
  NEW.tempo_mulai := m;
  NEW.due_date := coalesce(awal, terbit) + NEW.tempo_days;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._invoice_tempo_mulai() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS invoice_tempo_mulai ON public.invoices;
CREATE TRIGGER invoice_tempo_mulai BEFORE UPDATE OF tempo_days ON public.invoices FOR EACH ROW EXECUTE FUNCTION public._invoice_tempo_mulai();

CREATE OR REPLACE FUNCTION public._tempo_sj_kembali() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.kind = 'SJ_KEMBALI' AND NEW.shipment_id IS NOT NULL THEN
    UPDATE public.invoices SET due_date = (NEW.received_at AT TIME ZONE 'Asia/Makassar')::date + tempo_days
     WHERE shipment_id = NEW.shipment_id AND tempo_mulai = 'SJ' AND status IN ('UNPAID','PARTIAL') AND tempo_days IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM public.pks_billing b WHERE b.shipment_id = NEW.shipment_id);
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._tempo_sj_kembali() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS tempo_sj_kembali ON public.doc_handovers;
CREATE TRIGGER tempo_sj_kembali AFTER INSERT ON public.doc_handovers FOR EACH ROW EXECUTE FUNCTION public._tempo_sj_kembali();

CREATE OR REPLACE FUNCTION public.invoice_tempo_info(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE']);
  RETURN (SELECT jsonb_build_object('mulai', tempo_mulai, 'diterima', diterima_pelanggan, 'terbit', (created_at AT TIME ZONE 'Asia/Makassar')::date) FROM public.invoices WHERE id = p_id);
END $$;

CREATE OR REPLACE FUNCTION public.invoice_diterima(p_id uuid, p_tanggal date) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE i public.invoices; baru date;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','FINANCE']);
  SELECT * INTO i FROM public.invoices WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR i.tempo_mulai IS DISTINCT FROM 'INVOICE' OR i.status NOT IN ('UNPAID','PARTIAL') THEN
    RAISE EXCEPTION 'Tagihan ini tidak menghitung tempo dari tanggal invoice diterima.'; END IF;
  IF p_tanggal IS NULL OR p_tanggal < (i.created_at AT TIME ZONE 'Asia/Makassar')::date OR p_tanggal > (now() AT TIME ZONE 'Asia/Makassar')::date THEN
    RAISE EXCEPTION 'Tanggal diterima harus antara tanggal invoice dan hari ini.'; END IF;
  baru := p_tanggal + coalesce(i.tempo_days, 0);
  UPDATE public.invoices SET diterima_pelanggan = p_tanggal, due_date = baru WHERE id = p_id;
  PERFORM public.log_audit('invoice_diterima', 'invoices', p_id, jsonb_build_object('jatuhTempo', i.due_date), jsonb_build_object('diterima', p_tanggal, 'jatuhTempo', baru));
  RETURN jsonb_build_object('jatuhTempo', baru);
END $$;

CREATE OR REPLACE FUNCTION public.keuangan_pelanggan_daftar() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', c.id, 'nama', c.name, 'tempo', c.top_days, 'mulai', c.tempo_mulai, 'npwp', c.npwp, 'pph23', c.potong_pph23) ORDER BY c.name)
    FROM public.companies c WHERE c.status = 'ACTIVE'), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.keuangan_pelanggan_simpan(p_id uuid, p_tempo integer, p_mulai text, p_npwp text, p_pph23 boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE c public.companies; n text := nullif(regexp_replace(coalesce(p_npwp, ''), '[\s.\-]', '', 'g'), '');
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','FINANCE']);
  IF p_tempo IS NULL OR p_tempo < 0 OR p_tempo > 365 THEN RAISE EXCEPTION 'Tempo diisi 0 sampai 365 hari.'; END IF;
  IF nullif(p_mulai, '') IS NOT NULL AND p_mulai NOT IN ('RESI','SJ','INVOICE') THEN RAISE EXCEPTION 'Titik mulai tidak dikenal.'; END IF;
  IF n IS NOT NULL AND n !~ '^[0-9]{15,16}$' THEN RAISE EXCEPTION 'NPWP harus 15 atau 16 angka.'; END IF;
  SELECT * INTO c FROM public.companies WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Pelanggan tidak ditemukan.'; END IF;
  UPDATE public.companies SET top_days = p_tempo, tempo_mulai = nullif(p_mulai, ''), npwp = n, potong_pph23 = coalesce(p_pph23, false) WHERE id = p_id;
  PERFORM public.log_audit('keuangan_pelanggan_simpan', 'companies', p_id,
    jsonb_build_object('tempo', c.top_days, 'mulai', c.tempo_mulai, 'pph23', c.potong_pph23), jsonb_build_object('tempo', p_tempo, 'mulai', nullif(p_mulai, ''), 'pph23', p_pph23));
  RETURN jsonb_build_object('ok', true);
END $$;

-- Rekap penjualan: satu baris per resi yang ditagih pada periode itu. Sumber angkanya sama dengan finance_pajak_rekap.
CREATE OR REPLACE FUNCTION public.pajak_penjualan(p_dari date, p_sampai date) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE']);
  IF p_dari IS NULL OR p_sampai IS NULL OR p_sampai < p_dari OR p_sampai - p_dari > 366 THEN RAISE EXCEPTION 'Rentang tanggal tidak benar.'; END IF;
  RETURN coalesce((
    WITH kasir AS (
      SELECT s.id AS sid, s.resi_no, s.company_id,
             (coalesce(nullif(s.extra->'tagihanKasir'->>'at', '')::timestamptz, s.created_at) AT TIME ZONE 'Asia/Makassar')::date AS tgl,
             (s.extra->'tagihanKasir'->>'total')::bigint AS total, coalesce((s.extra->'tagihanKasir'->>'ppn')::bigint, 0) AS ppn
        FROM public.shipments s WHERE s.extra->'tagihanKasir'->>'total' IS NOT NULL AND s.status::text <> 'CANCELLED'
    ), inv AS (
      SELECT i.shipment_id AS sid, s.resi_no, i.company_id, (i.created_at AT TIME ZONE 'Asia/Makassar')::date AS tgl, i.total,
             coalesce((i.calc_snapshot->>'ppn')::bigint, 0) AS ppn
        FROM public.invoices i JOIN public.shipments s ON s.id = i.shipment_id
       WHERE i.status <> 'VOID' AND s.status::text <> 'CANCELLED' AND s.extra->'tagihanKasir'->>'total' IS NULL
    ), semua AS (
      SELECT * FROM kasir UNION ALL SELECT * FROM inv
    )
    SELECT jsonb_agg(jsonb_build_object('shipmentId', x.sid, 'tgl', x.tgl, 'resiNo', x.resi_no,
        'invoiceNo', (SELECT string_agg(i.invoice_no, ', ' ORDER BY i.invoice_no) FROM public.invoices i WHERE i.shipment_id = x.sid AND i.status <> 'VOID'),
        'faktur', d.faktur_no, 'pelanggan', coalesce(c.name, 'Perorangan'), 'npwp', c.npwp, 'dpp', x.total - x.ppn, 'ppn', x.ppn, 'total', x.total,
        'pph23', coalesce(d.pph23, CASE WHEN c.potong_pph23 THEN round((x.total - x.ppn) * 0.02)::bigint ELSE 0 END),
        'lunas', CASE WHEN EXISTS (SELECT 1 FROM public.invoices i WHERE i.shipment_id = x.sid AND i.status <> 'VOID')
            THEN NOT EXISTS (SELECT 1 FROM public.invoices i WHERE i.shipment_id = x.sid AND i.status NOT IN ('VOID','PAID'))
            ELSE coalesce((SELECT sum(p.amount) FROM public.shipment_payments sp JOIN public.payments p ON p.id = sp.payment_id
                            WHERE sp.shipment_id = x.sid AND p.voided_at IS NULL), 0) >= x.total END
      ) ORDER BY x.tgl, x.resi_no)
    FROM semua x LEFT JOIN public.companies c ON c.id = x.company_id LEFT JOIN public.pajak_dokumen d ON d.shipment_id = x.sid
    WHERE x.tgl BETWEEN p_dari AND p_sampai), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.pajak_dokumen_simpan(p_shipment uuid, p_faktur text, p_pph23 bigint) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE f text := nullif(left(btrim(coalesce(p_faktur, '')), 40), '');
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','FINANCE']);
  IF NOT EXISTS (SELECT 1 FROM public.shipments WHERE id = p_shipment) THEN RAISE EXCEPTION 'Resi tidak ditemukan.'; END IF;
  IF p_pph23 IS NOT NULL AND (p_pph23 < 0 OR p_pph23 > 100000000000) THEN RAISE EXCEPTION 'Jumlah PPh 23 tidak wajar.'; END IF;
  INSERT INTO public.pajak_dokumen(shipment_id, faktur_no, pph23, diubah_by) VALUES (p_shipment, f, p_pph23, auth.uid())
  ON CONFLICT (shipment_id) DO UPDATE SET faktur_no = f, pph23 = p_pph23, diubah_by = auth.uid(), diubah_at = now();
  PERFORM public.log_audit('pajak_dokumen_simpan', 'shipments', p_shipment, NULL, jsonb_build_object('faktur', f, 'pph23', p_pph23));
  RETURN jsonb_build_object('ok', true);
END $$;

DO $mig$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['invoice_tempo_info(uuid)','invoice_diterima(uuid,date)','keuangan_pelanggan_daftar()','keuangan_pelanggan_simpan(uuid,integer,text,text,boolean)',
    'pajak_penjualan(date,date)','pajak_dokumen_simpan(uuid,text,bigint)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $mig$;

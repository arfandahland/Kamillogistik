-- 202 (arahan pemilik, 22 Des 2026):
--  1) Status "Gagal bayar" pada tagihan (Finance menandai tagihan yang gagal ditagih: cek/transfer ditolak, pelanggan tidak membayar).
--     Bukan status tersendiri di tabel: penanda + catatan, jadi tagihan tetap UNPAID/PARTIAL dan lunas otomatis menghapus tampilannya.
--  2) Detail manifest memuat per resi: tipe pelanggan (Retail/Korporat/Mitra), status lunas, dan apakah ada surat jalan kembali.
--     Hanya untuk peran yang boleh melihat uang (Owner, Super Admin, Kasir, Kepala Operasional).
ALTER TABLE public.invoices ADD COLUMN IF NOT EXISTS gagal_bayar_at timestamptz, ADD COLUMN IF NOT EXISTS gagal_bayar_note text, ADD COLUMN IF NOT EXISTS gagal_bayar_oleh uuid REFERENCES public.users(id);

CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan di % : %', n, left(a, 60); END IF;
  EXECUTE replace(d, a, b);
END $$;

CREATE OR REPLACE FUNCTION public.invoice_gagal_bayar(p_id uuid, p_note text, p_batal boolean DEFAULT false) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE i public.invoices; nt text := nullif(btrim(coalesce(p_note, '')), '');
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','FINANCE']);
  SELECT * INTO i FROM public.invoices WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Tagihan tidak ditemukan.'; END IF;
  IF p_batal THEN
    UPDATE public.invoices SET gagal_bayar_at = NULL, gagal_bayar_note = NULL, gagal_bayar_oleh = NULL WHERE id = p_id;
    PERFORM public.log_audit('invoice_gagal_bayar_batal', 'invoices', p_id, NULL, jsonb_build_object('invoice', i.invoice_no));
    RETURN jsonb_build_object('ok', true, 'gagalBayar', false);
  END IF;
  IF i.status NOT IN ('UNPAID','PARTIAL') THEN RAISE EXCEPTION 'Hanya tagihan yang belum lunas yang bisa ditandai gagal bayar.'; END IF;
  IF nt IS NULL OR length(nt) < 5 THEN RAISE EXCEPTION 'Isi alasan gagal bayar (minimal 5 huruf), misalnya cek ditolak atau pelanggan tidak merespons.'; END IF;
  IF length(nt) > 300 THEN RAISE EXCEPTION 'Alasan terlalu panjang.'; END IF;
  UPDATE public.invoices SET gagal_bayar_at = now(), gagal_bayar_note = nt, gagal_bayar_oleh = auth.uid() WHERE id = p_id;
  PERFORM public.log_audit('invoice_gagal_bayar', 'invoices', p_id, NULL, jsonb_build_object('invoice', i.invoice_no, 'alasan', nt));
  RETURN jsonb_build_object('ok', true, 'gagalBayar', true);
END $$;
REVOKE ALL ON FUNCTION public.invoice_gagal_bayar(uuid, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.invoice_gagal_bayar(uuid, text, boolean) TO authenticated;

-- Daftar tagihan: status GAGAL_BAYAR + filter
SELECT pg_temp._ganti('staff_list_invoices',
  $a$'status', CASE WHEN i.status IN ('UNPAID','PARTIAL') AND i.due_date < today THEN 'OVERDUE' ELSE i.status END)$a$,
  $b$'gagalBayarNote', i.gagal_bayar_note, 'gagalBayarAt', i.gagal_bayar_at,
      'status', CASE WHEN i.status IN ('UNPAID','PARTIAL') AND i.gagal_bayar_at IS NOT NULL THEN 'GAGAL_BAYAR' WHEN i.status IN ('UNPAID','PARTIAL') AND i.due_date < today THEN 'OVERDUE' ELSE i.status END)$b$);
SELECT pg_temp._ganti('staff_list_invoices',
  $a$(p_status <> 'OVERDUE' AND i.status = p_status)$a$,
  $b$(p_status = 'GAGAL_BAYAR' AND i.status IN ('UNPAID','PARTIAL') AND i.gagal_bayar_at IS NOT NULL) OR (p_status NOT IN ('OVERDUE','GAGAL_BAYAR') AND i.status = p_status)$b$);
SELECT pg_temp._ganti('invoice_detail',
  $a$'info', public.public_company());$a$,
  $b$'gagalBayarAt', inv.gagal_bayar_at, 'gagalBayarNote', inv.gagal_bayar_note, 'info', public.public_company());$b$);

-- Detail manifest: tipe pelanggan, lunas, surat jalan kembali per resi
SELECT pg_temp._ganti('manifest_get', $a$DECLARE m public.manifests;$a$, $b$DECLARE m public.manifests; rr text;$b$);
SELECT pg_temp._ganti('manifest_get', $a$PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','MITRA_POS','DEPO','HUB_MANAGER','WAREHOUSE','KEPALA_OPS','CONTAINER_DRIVER','DRIVER','MV','MV_MASTER']);$a$,
  $b$rr := public.require_role(ARRAY['SUPER_ADMIN','OWNER','MITRA_POS','DEPO','HUB_MANAGER','WAREHOUSE','KEPALA_OPS','CONTAINER_DRIVER','DRIVER','MV','MV_MASTER']);$b$);
SELECT pg_temp._ganti('manifest_get', $a$'isi', s.contents,$a$,
  $b$'isi', s.contents,
        'tipe', CASE WHEN rr IN ('SUPER_ADMIN','OWNER','MITRA_POS','KEPALA_OPS') THEN coalesce(s.extra->>'tipePelanggan', CASE WHEN s.company_id IS NOT NULL THEN 'KORPORAT' END, 'BELUM') END,
        'lunas', CASE WHEN rr IN ('SUPER_ADMIN','OWNER','MITRA_POS','KEPALA_OPS') THEN
          (EXISTS (SELECT 1 FROM public.invoices v WHERE v.shipment_id = s.id AND v.status = 'PAID')
           OR (coalesce((s.extra->'tagihanKasir'->>'total')::numeric, 0) > 0 AND (SELECT coalesce(sum(p.amount), 0) FROM public.shipment_payments sp JOIN public.payments p ON p.id = sp.payment_id WHERE sp.shipment_id = s.id) >= (s.extra->'tagihanKasir'->>'total')::numeric)) END,
        'sjKembali', CASE WHEN rr IN ('SUPER_ADMIN','OWNER','MITRA_POS','KEPALA_OPS') THEN s.extra->'suratJalanKembali' END,$b$);

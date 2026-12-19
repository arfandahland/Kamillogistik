-- 179: Pesanan dari Sales langsung masuk antrean Kasir cabangnya (memakai antrean catatan depo yang sama, ditandai sumber SALES).
--      Sales wajib mengisi nama, alamat, HP pengirim dan penerima, tujuan, isi barang, jumlah koli.
ALTER TABLE public.depo_intakes ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'DEPO';
ALTER TABLE public.depo_intakes ADD COLUMN IF NOT EXISTS sender_address text;
ALTER TABLE public.depo_intakes ADD COLUMN IF NOT EXISTS receiver_address text;
DO $$ BEGIN
  ALTER TABLE public.depo_intakes ADD CONSTRAINT depo_intakes_source_check CHECK (source IN ('DEPO','SALES'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE public.depo_intakes ADD CONSTRAINT depo_intakes_alamat_check CHECK ((sender_address IS NULL OR length(sender_address) <= 300) AND (receiver_address IS NULL OR length(receiver_address) <= 300));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE OR REPLACE FUNCTION public.sales_intake_create(p_sender text, p_sender_phone text, p_sender_address text, p_receiver text, p_receiver_phone text, p_receiver_address text,
  p_destination text, p_item text, p_qty integer, p_weight numeric DEFAULT NULL, p_note text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE b uuid := public.my_branch(); iid uuid; c text;
BEGIN
  PERFORM public.require_role(ARRAY['CS_SALES']);
  IF b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke cabang.'; END IF;
  IF coalesce(length(trim(p_sender)), 0) < 2 THEN RAISE EXCEPTION 'Isi nama pengirim.'; END IF;
  IF regexp_replace(coalesce(p_sender_phone, ''), '\D', '', 'g') !~ '^[0-9]{8,15}$' THEN RAISE EXCEPTION 'Isi nomor HP pengirim yang benar.'; END IF;
  IF coalesce(length(trim(p_sender_address)), 0) < 5 THEN RAISE EXCEPTION 'Isi alamat pengirim.'; END IF;
  IF coalesce(length(trim(p_receiver)), 0) < 2 THEN RAISE EXCEPTION 'Isi nama penerima.'; END IF;
  IF regexp_replace(coalesce(p_receiver_phone, ''), '\D', '', 'g') !~ '^[0-9]{8,15}$' THEN RAISE EXCEPTION 'Isi nomor HP penerima yang benar.'; END IF;
  IF coalesce(length(trim(p_receiver_address)), 0) < 5 THEN RAISE EXCEPTION 'Isi alamat penerima.'; END IF;
  IF coalesce(length(trim(p_destination)), 0) < 2 THEN RAISE EXCEPTION 'Isi kota tujuan.'; END IF;
  IF coalesce(length(trim(p_item)), 0) < 3 THEN RAISE EXCEPTION 'Isi keterangan barang (minimal 3 huruf).'; END IF;
  IF coalesce(p_qty, 0) < 1 OR p_qty > 1000 THEN RAISE EXCEPTION 'Jumlah koli 1 sampai 1000. Jumlah ini menentukan berapa label resi yang dibuat Kasir.'; END IF;
  IF p_weight IS NOT NULL AND (p_weight <= 0 OR p_weight > 1000000) THEN RAISE EXCEPTION 'Perkiraan berat tidak wajar.'; END IF;
  c := 'SL-' || to_char((now() AT TIME ZONE 'Asia/Makassar')::date, 'YYMMDD') || '-' || lpad(nextval('public.depo_intake_seq')::text, 4, '0');
  INSERT INTO public.depo_intakes(code, branch_id, sender_name, sender_phone, sender_address, receiver_name, receiver_phone, receiver_address, destination, item_desc, qty, weight_kg, note, created_by, source)
  VALUES (c, b, trim(p_sender), trim(p_sender_phone), left(trim(p_sender_address), 300), trim(p_receiver), trim(p_receiver_phone), left(trim(p_receiver_address), 300),
          left(trim(p_destination), 160), left(trim(p_item), 300), p_qty, p_weight, nullif(left(trim(coalesce(p_note, '')), 500), ''), auth.uid(), 'SALES')
  RETURNING id INTO iid;
  PERFORM public.log_audit('sales_intake_create', 'depo_intakes', iid, NULL, jsonb_build_object('kode', c, 'koli', p_qty));
  RETURN jsonb_build_object('id', iid, 'code', c);
END $$;
REVOKE ALL ON FUNCTION public.sales_intake_create(text,text,text,text,text,text,text,text,integer,numeric,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sales_intake_create(text,text,text,text,text,text,text,text,integer,numeric,text) TO authenticated;

DO $$
DECLARE d text; n text;
BEGIN
  -- daftar: tambah sumber dan alamat; Sales hanya melihat catatannya sendiri
  d := pg_get_functiondef('public.depo_intake_list'::regproc); n := d;
  n := replace(n, 'ARRAY[''SUPER_ADMIN'',''OWNER'',''DEPO'',''MITRA_POS'']', 'ARRAY[''SUPER_ADMIN'',''OWNER'',''DEPO'',''MITRA_POS'',''CS_SALES'']');
  n := replace(n, 'WHERE r IN (''SUPER_ADMIN'',''OWNER'') OR branch_id = b GROUP BY status', 'WHERE r IN (''SUPER_ADMIN'',''OWNER'') OR (branch_id = b AND (r <> ''CS_SALES'' OR created_by = auth.uid())) GROUP BY status');
  n := replace(n, 'i.item_desc AS barang,', 'i.source AS sumber, i.sender_address AS "alamatPengirim", i.receiver_address AS "alamatPenerima", i.item_desc AS barang,');
  n := replace(n, 'WHERE (r IN (''SUPER_ADMIN'',''OWNER'') OR i.branch_id = b) AND', 'WHERE (r IN (''SUPER_ADMIN'',''OWNER'') OR (i.branch_id = b AND (r <> ''CS_SALES'' OR i.created_by = auth.uid()))) AND');
  IF n = d OR position('CS_SALES' in n) = 0 OR position('alamatPengirim' in n) = 0 OR position('OR i.created_by = auth.uid()' in n) = 0 OR position('OR created_by = auth.uid()' in n) = 0 THEN RAISE EXCEPTION 'pola depo_intake_list tidak ditemukan'; END IF;
  EXECUTE n;
  -- aksi: Sales boleh membatalkan pesanannya sendiri selama belum diambil Kasir
  d := pg_get_functiondef('public.depo_intake_set'::regproc); n := d;
  n := replace(n, 'ARRAY[''MITRA_POS'',''DEPO'',''SUPER_ADMIN'']', 'ARRAY[''MITRA_POS'',''DEPO'',''SUPER_ADMIN'',''CS_SALES'']');
  n := replace(n, 'IF r = ''DEPO'' AND i.status <> ''BARU'' THEN', 'IF r = ''CS_SALES'' AND i.created_by IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION ''Catatan barang tidak ditemukan.''; END IF;
    IF r IN (''DEPO'',''CS_SALES'') AND i.status <> ''BARU'' THEN');
  IF n = d OR position('CS_SALES' in n) = 0 THEN RAISE EXCEPTION 'pola depo_intake_set tidak ditemukan'; END IF;
  EXECUTE n;
END $$;

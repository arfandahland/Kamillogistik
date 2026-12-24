-- 220 (arahan pemilik, 24 Des 2026): umur piutang, laba per cabang, antrean WhatsApp, posisi driver.

-- 1. Umur piutang per pelanggan (SUPER_ADMIN, OWNER, FINANCE).
CREATE OR REPLACE FUNCTION public.piutang_umur() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE hari date := (now() AT TIME ZONE 'Asia/Makassar')::date;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE']);
  RETURN (WITH inv AS (
      SELECT i.id, i.invoice_no, i.public_token, sh.resi_no, coalesce(c.name, 'Pelanggan umum') AS pelanggan, i.company_id,
             i.total - coalesce((SELECT sum(pa.amount) FROM public.payment_allocations pa JOIN public.payments p ON p.id = pa.payment_id
                                  WHERE pa.invoice_id = i.id AND p.voided_at IS NULL), 0) AS sisa,
             coalesce(i.due_date::date, (i.created_at AT TIME ZONE 'Asia/Makassar')::date + coalesce(i.tempo_days, 0)) AS jatuh_tempo
      FROM public.invoices i JOIN public.shipments sh ON sh.id = i.shipment_id LEFT JOIN public.companies c ON c.id = i.company_id
      WHERE i.status IN ('UNPAID','PARTIAL')),
    b AS (SELECT *, hari - jatuh_tempo AS telat,
            CASE WHEN hari - jatuh_tempo <= 0 THEN 'belum' WHEN hari - jatuh_tempo <= 7 THEN 'd1_7' WHEN hari - jatuh_tempo <= 30 THEN 'd8_30'
                 WHEN hari - jatuh_tempo <= 60 THEN 'd31_60' ELSE 'd60p' END AS bucket FROM inv WHERE sisa > 0)
    SELECT jsonb_build_object(
      'total', coalesce((SELECT sum(sisa) FROM b), 0),
      'bucket', (SELECT jsonb_build_object('belum', coalesce(sum(sisa) FILTER (WHERE bucket='belum'),0), 'd1_7', coalesce(sum(sisa) FILTER (WHERE bucket='d1_7'),0),
                   'd8_30', coalesce(sum(sisa) FILTER (WHERE bucket='d8_30'),0), 'd31_60', coalesce(sum(sisa) FILTER (WHERE bucket='d31_60'),0), 'd60p', coalesce(sum(sisa) FILTER (WHERE bucket='d60p'),0)) FROM b),
      'pelanggan', coalesce((SELECT jsonb_agg(x ORDER BY (x->>'total')::bigint DESC) FROM (
          SELECT jsonb_build_object('nama', pelanggan, 'companyId', company_id, 'tagihan', count(*), 'total', sum(sisa)::bigint,
            'belum', coalesce(sum(sisa) FILTER (WHERE bucket='belum'),0)::bigint, 'd1_7', coalesce(sum(sisa) FILTER (WHERE bucket='d1_7'),0)::bigint,
            'd8_30', coalesce(sum(sisa) FILTER (WHERE bucket='d8_30'),0)::bigint, 'd31_60', coalesce(sum(sisa) FILTER (WHERE bucket='d31_60'),0)::bigint,
            'd60p', coalesce(sum(sisa) FILTER (WHERE bucket='d60p'),0)::bigint, 'terlama', max(telat)) AS x
          FROM b GROUP BY pelanggan, company_id) q), '[]'::jsonb),
      'tagihan', coalesce((SELECT jsonb_agg(x ORDER BY (x->>'telat')::int DESC) FROM (
          SELECT jsonb_build_object('invoiceNo', invoice_no, 'token', public_token, 'resiNo', resi_no, 'pelanggan', pelanggan, 'sisa', sisa::bigint, 'jatuhTempo', jatuh_tempo, 'telat', telat) AS x
          FROM b WHERE telat > 0 ORDER BY telat DESC LIMIT 100) q), '[]'::jsonb)));
END $$;
REVOKE ALL ON FUNCTION public.piutang_umur() FROM PUBLIC, anon; GRANT EXECUTE ON FUNCTION public.piutang_umur() TO authenticated;

-- 2. Laba per cabang asal (ditambahkan ke profit_report).
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan di % : %', n, left(a, 70); END IF;
  EXECUTE replace(d, a, b);
END $$;
SELECT pg_temp._ganti('profit_report', $a$      'kapal', coalesce((SELECT jsonb_agg($a$,
$b$      'cabang', coalesce((SELECT jsonb_agg(x ORDER BY (x->>'margin')::bigint DESC) FROM (
          SELECT jsonb_build_object('cabang', asal, 'resi', count(*), 'pendapatan', sum(pendapatan), 'biaya', sum(hpp + biaya_manifest), 'margin', sum(margin)) AS x FROM row GROUP BY asal) q), '[]'::jsonb),
      'kapal', coalesce((SELECT jsonb_agg($b$);

-- 3. Antrean WhatsApp: pesan disiapkan sistem, petugas menekan "Kirim" (membuka WhatsApp dengan pesan terisi) lalu menandai terkirim.
CREATE TABLE IF NOT EXISTS public.wa_antrean (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jenis text NOT NULL CHECK (jenis IN ('STATUS','TAGIH')),
  kode text NOT NULL,
  shipment_id uuid REFERENCES public.shipments(id) ON DELETE CASCADE,
  invoice_id uuid REFERENCES public.invoices(id) ON DELETE CASCADE,
  branch_id uuid,
  nama text, phone text NOT NULL, pesan text NOT NULL,
  status text NOT NULL DEFAULT 'ANTRE' CHECK (status IN ('ANTRE','TERKIRIM','LEWAT')),
  created_at timestamptz NOT NULL DEFAULT now(), sent_at timestamptz, sent_by uuid
);
CREATE UNIQUE INDEX IF NOT EXISTS wa_antrean_unik ON public.wa_antrean (jenis, kode);
ALTER TABLE public.wa_antrean ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.wa_antrean FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public._wa_nomor(p text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT CASE WHEN d ~ '^0[0-9]{8,13}$' THEN '62' || substr(d, 2) WHEN d ~ '^62[0-9]{8,13}$' THEN d ELSE NULL END
  FROM (SELECT regexp_replace(coalesce(p, ''), '[^0-9]', '', 'g') AS d) q
$$;

CREATE OR REPLACE FUNCTION public.wa_siapkan() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE n1 int; n2 int; hari date := (now() AT TIME ZONE 'Asia/Makassar')::date;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE','CS_SALES','MITRA_POS']);
  INSERT INTO public.wa_antrean(jenis, kode, shipment_id, branch_id, nama, phone, pesan)
  SELECT 'STATUS', s.id::text || ':' || t.status, s.id, s.origin_id,
         CASE WHEN t.status IN ('AT_DEST_HUB','OUT_FOR_DELIVERY') THEN s.receiver_name ELSE s.sender_name END,
         public._wa_nomor(CASE WHEN t.status IN ('AT_DEST_HUB','OUT_FOR_DELIVERY') THEN s.receiver_phone ELSE s.sender_phone END),
         'Halo, kabar dari Kamil Logistik Express. Resi ' || s.resi_no || ' ' ||
         CASE t.status WHEN 'CREATED' THEN 'sudah kami terima.' WHEN 'IN_TRANSIT_SEA' THEN 'sudah berangkat dan sedang dalam perjalanan.'
           WHEN 'AT_DEST_HUB' THEN 'sudah tiba di gudang tujuan.' WHEN 'OUT_FOR_DELIVERY' THEN 'sedang diantar atau siap diambil.' ELSE 'sudah diterima. Terima kasih.' END
         || ' Pantau di https://kamillogistik.com/lacak/' || s.resi_no
  FROM (SELECT DISTINCT ON (shipment_id, status) shipment_id, status FROM public.tracking_logs
        WHERE status IN ('CREATED','IN_TRANSIT_SEA','AT_DEST_HUB','OUT_FOR_DELIVERY','DELIVERED') AND coalesce(server_ts, created_at) > now() - interval '48 hours'
        ORDER BY shipment_id, status, coalesce(server_ts, created_at) DESC) t
  JOIN public.shipments s ON s.id = t.shipment_id
  WHERE s.status <> 'CANCELLED' AND public._wa_nomor(CASE WHEN t.status IN ('AT_DEST_HUB','OUT_FOR_DELIVERY') THEN s.receiver_phone ELSE s.sender_phone END) IS NOT NULL
  ON CONFLICT (jenis, kode) DO NOTHING;
  GET DIAGNOSTICS n1 = ROW_COUNT;
  INSERT INTO public.wa_antrean(jenis, kode, invoice_id, shipment_id, branch_id, nama, phone, pesan)
  SELECT 'TAGIH', i.id::text || ':' || to_char(hari, 'IYYY-IW'), i.id, s.id, s.origin_id, coalesce(c.name, s.sender_name),
         public._wa_nomor(coalesce(c.phone, s.sender_phone)),
         'Halo, pengingat dari Kamil Logistik Express: tagihan ' || i.invoice_no || ' (resi ' || s.resi_no || ') sebesar Rp ' ||
         to_char(i.total - coalesce((SELECT sum(pa.amount) FROM public.payment_allocations pa JOIN public.payments p ON p.id = pa.payment_id WHERE pa.invoice_id = i.id AND p.voided_at IS NULL), 0), 'FM999G999G999G999') ||
         ' ' || CASE WHEN coalesce(i.due_date::date, (i.created_at AT TIME ZONE 'Asia/Makassar')::date + coalesce(i.tempo_days, 0)) < hari THEN 'sudah lewat jatuh tempo.' ELSE 'segera jatuh tempo.' END ||
         ' Rincian: https://kamillogistik.com/invoice/' || i.public_token || ' Terima kasih.'
  FROM public.invoices i JOIN public.shipments s ON s.id = i.shipment_id LEFT JOIN public.companies c ON c.id = i.company_id
  WHERE i.status IN ('UNPAID','PARTIAL') AND i.public_token IS NOT NULL
    AND coalesce(i.due_date::date, (i.created_at AT TIME ZONE 'Asia/Makassar')::date + coalesce(i.tempo_days, 0)) <= hari + 2
    AND public._wa_nomor(coalesce(c.phone, s.sender_phone)) IS NOT NULL
  ON CONFLICT (jenis, kode) DO NOTHING;
  GET DIAGNOSTICS n2 = ROW_COUNT;
  RETURN jsonb_build_object('status', n1, 'tagih', n2);
END $$;

CREATE OR REPLACE FUNCTION public.wa_antrean_list(p_status text DEFAULT 'ANTRE') RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE','CS_SALES','MITRA_POS']);
  RETURN coalesce((SELECT jsonb_agg(x ORDER BY (x->>'at') DESC) FROM (
    SELECT jsonb_build_object('id', w.id, 'jenis', w.jenis, 'nama', w.nama, 'phone', w.phone, 'pesan', w.pesan, 'status', w.status, 'at', w.created_at) AS x
    FROM public.wa_antrean w WHERE w.status = coalesce(p_status, 'ANTRE') AND (r <> 'MITRA_POS' OR b IS NULL OR w.branch_id = b) ORDER BY w.created_at DESC LIMIT 200) q), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.wa_tandai(p_id uuid, p_status text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','FINANCE','CS_SALES','MITRA_POS']);
  IF p_status NOT IN ('TERKIRIM','LEWAT') THEN RAISE EXCEPTION 'Status tidak dikenal.'; END IF;
  UPDATE public.wa_antrean SET status = p_status, sent_at = now(), sent_by = auth.uid()
  WHERE id = p_id AND status = 'ANTRE' AND (r <> 'MITRA_POS' OR b IS NULL OR branch_id = b);
  IF NOT FOUND THEN RAISE EXCEPTION 'Pesan tidak ditemukan atau sudah diproses.'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.wa_siapkan(), public.wa_antrean_list(text), public.wa_tandai(uuid, text), public._wa_nomor(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.wa_siapkan(), public.wa_antrean_list(text), public.wa_tandai(uuid, text) TO authenticated;

-- 4. Posisi driver (hanya dikirim saat aplikasi driver terbuka dan driver mengizinkan lokasi).
CREATE TABLE IF NOT EXISTS public.driver_posisi (
  user_id uuid PRIMARY KEY, lat numeric(9,6) NOT NULL, lng numeric(9,6) NOT NULL, akurasi_m int, at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.driver_posisi ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.driver_posisi FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.driver_ping(p_lat numeric, p_lng numeric, p_akurasi int DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['DRIVER','CONTAINER_DRIVER']);
  IF p_lat IS NULL OR p_lng IS NULL OR p_lat NOT BETWEEN -90 AND 90 OR p_lng NOT BETWEEN -180 AND 180 THEN RAISE EXCEPTION 'Lokasi tidak valid.'; END IF;
  INSERT INTO public.driver_posisi(user_id, lat, lng, akurasi_m, at) VALUES (auth.uid(), p_lat, p_lng, p_akurasi, now())
  ON CONFLICT (user_id) DO UPDATE SET lat = EXCLUDED.lat, lng = EXCLUDED.lng, akurasi_m = EXCLUDED.akurasi_m, at = now();
END $$;
CREATE OR REPLACE FUNCTION public.driver_posisi_list() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; b uuid := public.my_branch();
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN','OWNER','HUB_MANAGER','CS_SALES']);
  RETURN coalesce((SELECT jsonb_agg(x ORDER BY (x->>'at') DESC) FROM (
    SELECT jsonb_build_object('nama', u.full_name, 'role', e.role, 'lat', d.lat, 'lng', d.lng, 'akurasi', d.akurasi_m, 'at', d.at, 'menit', round(extract(epoch FROM now() - d.at) / 60)) AS x
    FROM public.driver_posisi d JOIN public.users u ON u.id = d.user_id JOIN public.employee_profiles e ON e.user_id = d.user_id
    WHERE d.at > now() - interval '12 hours' AND (r <> 'HUB_MANAGER' OR b IS NULL OR e.branch_id = b)) q), '[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.driver_ping(numeric, numeric, int), public.driver_posisi_list() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.driver_ping(numeric, numeric, int), public.driver_posisi_list() TO authenticated;

-- 192 (arahan pemilik, 21 Des 2026): Kasir boleh mengubah berat tagih mengikuti surat jalan mitra atau korporat pengirim
-- (hitungan mereka sering lebih tinggi daripada timbangan gudang). Wajib isi alasan (mis. nomor surat jalan); berat tidak boleh
-- di bawah minimum zona (50 atau 100 kg). Berat gudang tetap tersimpan di samping berat Kasir, dan invoice Finance memakai berat Kasir.
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS text LANGUAGE plpgsql AS $$
BEGIN
  IF position(a in n) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan: %', left(a, 80); END IF;
  RETURN replace(n, a, b);
END $$;

DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.resi_set_tagihan(uuid,text,text,bigint,jsonb,boolean)'::regprocedure);
  n := pg_temp._ganti(d, 'p_ppn boolean DEFAULT false)', 'p_ppn boolean DEFAULT false, p_berat numeric DEFAULT NULL, p_alasan text DEFAULT NULL)');
  n := pg_temp._ganti(n, 'total bigint; mn numeric;', 'total bigint; mn numeric; manual boolean := false; gud numeric;');
  n := pg_temp._ganti(n, 'qty := ceil(qty);',
    'qty := ceil(qty);
    gud := qty;
    IF p_berat IS NOT NULL AND ceil(p_berat) <> gud THEN
      IF p_berat <= 0 OR p_berat > 1000000 THEN RAISE EXCEPTION ''Berat tagih tidak masuk akal.''; END IF;
      IF ceil(p_berat) < mn THEN RAISE EXCEPTION ''Berat tagih paling sedikit % kg untuk tujuan ini.'', mn; END IF;
      IF length(btrim(coalesce(p_alasan, ''''))) < 5 OR length(p_alasan) > 200 THEN RAISE EXCEPTION ''Isi alasan perubahan berat (misalnya nomor surat jalan mitra atau perusahaan), 5 sampai 200 huruf.''; END IF;
      manual := true; qty := ceil(p_berat);
    END IF;');
  n := pg_temp._ganti(n, '''dasar'', ''TERBESAR'', ''minKg'', mn,', '''dasar'', ''TERBESAR'', ''minKg'', mn, ''beratManual'', manual, ''beratGudangKg'', gud, ''alasanBerat'', CASE WHEN manual THEN btrim(p_alasan) END,');
  n := pg_temp._ganti(n, '''qty'', qty, ''ppn'', ppn)', '''qty'', qty, ''ppn'', ppn, ''beratManual'', manual, ''beratGudangKg'', gud, ''alasan'', CASE WHEN manual THEN btrim(p_alasan) END)');
  DROP FUNCTION public.resi_set_tagihan(uuid,text,text,bigint,jsonb,boolean);
  EXECUTE n;

  d := pg_get_functiondef('public.invoice_issue'::regproc);
  n := pg_temp._ganti(d, 'p_qty := ceil(greatest(public.berat_tagih_barang(p_shipment, CASE s.mode WHEN ''UDARA'' THEN 6000 ELSE 4000 END), public.berat_minimum_resi(s)));',
    'IF coalesce((s.extra->''tagihanKasir''->>''beratManual'')::boolean, false) AND s.extra->''tagihanKasir''->>''satuan'' = ''KG'' THEN
        p_qty := (s.extra->''tagihanKasir''->>''qty'')::numeric;
      ELSE
        p_qty := ceil(greatest(public.berat_tagih_barang(p_shipment, CASE s.mode WHEN ''UDARA'' THEN 6000 ELSE 4000 END), public.berat_minimum_resi(s)));
      END IF;');
  n := pg_temp._ganti(n, '''volumeM3'', round(vol_cm3 / 1000000.0, 4), ''note'',',
    '''volumeM3'', round(vol_cm3 / 1000000.0, 4), ''beratManual'', coalesce((s.extra->''tagihanKasir''->>''beratManual'')::boolean, false) AND p_basis = ''KG'', ''alasanBerat'', s.extra->''tagihanKasir''->>''alasanBerat'', ''note'',');
  EXECUTE n;
END $$;

REVOKE ALL ON FUNCTION public.resi_set_tagihan(uuid,text,text,bigint,jsonb,boolean,numeric,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.resi_set_tagihan(uuid,text,text,bigint,jsonb,boolean,numeric,text) TO authenticated;

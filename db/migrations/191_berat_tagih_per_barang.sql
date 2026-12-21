-- 191 (temuan pemilik, 21 Des 2026): berat tagih dihitung PER BARANG (terbesar antara berat aktual dan berat volume tiap barang),
-- lalu dijumlahkan, minimal berat minimum zona. Sebelumnya Kasir memakai terbesar dari JUMLAH aktual vs JUMLAH volume,
-- sehingga barang 14 kg (volume 17 kg) di Kasir muncul 14 kg padahal gudang menampilkan 17 kg.
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS text LANGUAGE plpgsql AS $$
BEGIN
  IF position(a in n) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan: %', left(a, 80); END IF;
  RETURN replace(n, a, b);
END $$;

CREATE OR REPLACE FUNCTION public.berat_tagih_barang(p_shipment uuid, p_div int) RETURNS numeric
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce(sum(greatest(coalesce(weight_kg, 0), coalesce(l_cm * w_cm * h_cm, 0) / p_div::numeric)), 0)
  FROM public.shipment_items WHERE shipment_id = p_shipment;
$$;
REVOKE ALL ON FUNCTION public.berat_tagih_barang(uuid, int) FROM PUBLIC, anon, authenticated;

DO $$
DECLARE d text; n text; f text;
BEGIN
  -- hitung ulang berat tagih saat gudang menimbang
  FOREACH f IN ARRAY ARRAY['_hitung_berat_tagih', 'measure_item', 'measure_items_bulk'] LOOP
    d := pg_get_functiondef(('public.' || f)::regproc);
    n := pg_temp._ganti(d, 'greatest(tot_kg, round(tot_vol / div, 2), public.berat_minimum_resi(s))', 'greatest(round(public.berat_tagih_barang(s.id, div), 2), public.berat_minimum_resi(s))');
    IF f <> '_hitung_berat_tagih' THEN
      n := pg_temp._ganti(n, 'greatest(tot_kg, round(tot_vol / div, 2)) < public.berat_minimum_resi(s)', 'round(public.berat_tagih_barang(s.id, div), 2) < public.berat_minimum_resi(s)');
    END IF;
    EXECUTE n;
  END LOOP;

  d := pg_get_functiondef('public.resi_set_tagihan'::regproc);
  n := pg_temp._ganti(d, 'qty := greatest(akt, vol_kg, mn);', 'qty := greatest(public.berat_tagih_barang(p_id, div), mn);');
  n := pg_temp._ganti(n, '''aktualKg'', akt,', '''terbesarKg'', public.berat_tagih_barang(p_id, div), ''aktualKg'', akt,');
  EXECUTE n;

  d := pg_get_functiondef('public.invoice_issue'::regproc);
  n := pg_temp._ganti(d, 'greatest(akt, vol_cm3 / CASE s.mode WHEN ''UDARA'' THEN 6000 ELSE 4000 END, public.berat_minimum_resi(s))',
    'greatest(public.berat_tagih_barang(p_shipment, CASE s.mode WHEN ''UDARA'' THEN 6000 ELSE 4000 END), public.berat_minimum_resi(s))');
  EXECUTE n;
END $$;

-- hitung ulang resi yang sudah selesai ditimbang
UPDATE public.shipments s SET berat_tagih_kg = greatest(round(public.berat_tagih_barang(s.id, CASE s.mode WHEN 'UDARA' THEN 6000 ELSE 4000 END), 2), public.berat_minimum_resi(s))
WHERE s.berat_tagih_kg IS NOT NULL;

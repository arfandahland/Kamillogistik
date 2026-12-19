-- 178: (1) PPN 1,1% opsional pada invoice (elemen {"code":"PPN"} di p_lines; angka dihitung server dari ongkos + biaya lain);
--      (2) nama pengirim boleh kosong di resi (disimpan "Tanpa nama").
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.invoice_issue'::regproc);
  n := d;
  n := replace(n, 'rl text; rule text;', 'rl text; ppn_flag boolean := false; ppn bigint := 0; rule text;');
  n := replace(n, '  IF jsonb_typeof(coalesce(p_lines, ''[]''::jsonb)) <> ''array''',
    '  IF jsonb_typeof(coalesce(p_lines, ''[]''::jsonb)) = ''array'' THEN
    ppn_flag := EXISTS (SELECT 1 FROM jsonb_array_elements(coalesce(p_lines, ''[]''::jsonb)) e WHERE e->>''code'' = ''PPN'');
    p_lines := coalesce((SELECT jsonb_agg(e) FROM jsonb_array_elements(coalesce(p_lines, ''[]''::jsonb)) e WHERE coalesce(e->>''code'', '''') <> ''PPN''), ''[]''::jsonb);
  END IF;
  IF jsonb_typeof(coalesce(p_lines, ''[]''::jsonb)) <> ''array''');
  n := replace(n, '  total := freight + sc_total;', '  total := freight + sc_total;
  IF ppn_flag THEN ppn := round((freight + sc_total) * 0.011)::bigint; total := total + ppn; END IF;');
  n := replace(n, '  UPDATE public.invoices SET billing_rule = rule, tempo_days = tdays WHERE id = inv;', '  IF ppn > 0 THEN
    INSERT INTO public.invoice_lines(invoice_id, description, amount) VALUES (inv, ''PPN 1,1%'', ppn);
    UPDATE public.invoices SET calc_snapshot = calc_snapshot || jsonb_build_object(''ppn'', ppn, ''ppnPersen'', 1.1) WHERE id = inv;
  END IF;
  UPDATE public.invoices SET billing_rule = rule, tempo_days = tdays WHERE id = inv;');
  IF n = d OR position('ppn_flag' in n) = 0 OR position('PPN 1,1%' in n) = 0 OR position('total + ppn' in n) = 0 THEN RAISE EXCEPTION 'pola invoice_issue tidak ditemukan'; END IF;
  EXECUTE n;

  d := pg_get_functiondef('public.create_shipment_full'::regproc);
  n := replace(d, 'IF coalesce(trim(p_sender_name), '''') = '''' OR coalesce(trim(p_receiver_name), '''') = '''' THEN RAISE EXCEPTION ''Nama pengirim dan penerima harus diisi''; END IF;',
                  'IF coalesce(trim(p_receiver_name), '''') = '''' THEN RAISE EXCEPTION ''Nama penerima harus diisi''; END IF;');
  n := replace(n, 'trim(p_sender_name), nullif(trim(p_sender_phone)', 'coalesce(nullif(trim(p_sender_name), ''''), ''Tanpa nama''), nullif(trim(p_sender_phone)');
  IF n = d OR position('Tanpa nama' in n) = 0 OR position('Nama penerima harus diisi' in n) = 0 THEN RAISE EXCEPTION 'pola create_shipment_full tidak ditemukan'; END IF;
  EXECUTE n;
END $$;

-- 216 (arahan pemilik, 23 Des 2026):
--  1) Ubah berat/ukuran koli oleh Kasir: tagihan Kasir dihitung ulang otomatis (kecuali berat sengaja diikuti surat jalan).
--  2) Finance, Finance cabang, dan Kepala cabang boleh MELIHAT manifest (hanya baca; cabang hanya manifest yang asal atau tujuannya cabang sendiri).
--  3) Super Admin tanpa cabang boleh mencatat pengeluaran dan inventaris (dicatat di cabang pusat Jakarta).
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan di % : %', n, left(a, 70); END IF;
  EXECUTE replace(d, a, b);
END $$;

SELECT pg_temp._ganti('kasir_ubah_timbang_koli',
  $a$  INSERT INTO public.shipment_revisions(shipment_id, kind, changes, reason, by_user)
  VALUES (p_id, 'UBAH', jsonb_build_object('timbang'$a$,
  $b$  DECLARE tk jsonb := (SELECT sh.extra->'tagihanKasir' FROM public.shipments sh WHERE sh.id = p_id);
  BEGIN
    IF tk IS NOT NULL AND done = total AND coalesce((tk->>'beratManual')::boolean, false) = false AND tk->>'tarif' IS NOT NULL THEN
      PERFORM public.resi_set_tagihan(p_id, coalesce(tk->>'satuan', 'KG'), 'TERBESAR', (tk->>'tarif')::bigint,
        coalesce((SELECT jsonb_agg(jsonb_build_object('label', l->>'label', 'amount', (l->>'amount')::bigint)) FROM jsonb_array_elements(coalesce(tk->'lines', '[]'::jsonb)) l WHERE (l->>'amount') ~ '^[0-9]+$'), '[]'::jsonb),
        coalesce((tk->>'ppnAktif')::boolean, false));
    END IF;
  END;
  INSERT INTO public.shipment_revisions(shipment_id, kind, changes, reason, by_user)
  VALUES (p_id, 'UBAH', jsonb_build_object('timbang'$b$);

SELECT pg_temp._ganti('manifest_get', $a$ARRAY['SUPER_ADMIN','OWNER','MITRA_POS','DEPO'$a$, $b$ARRAY['SUPER_ADMIN','OWNER','FINANCE','FINANCE_CABANG','KEPALA_CABANG','MITRA_POS','DEPO'$b$);
SELECT pg_temp._ganti('manifest_visible', $a$public.my_role() IN ('SUPER_ADMIN','OWNER')
$a$, $b$public.my_role() IN ('SUPER_ADMIN','OWNER','FINANCE')
    OR (public.my_role() IN ('FINANCE_CABANG','KEPALA_CABANG') AND public.my_branch() IS NOT NULL AND (m.origin_id = public.my_branch() OR m.dest_id = public.my_branch()))
$b$);

SELECT pg_temp._ganti('pengeluaran_add', $a$b uuid := public.my_branch();$a$, $b$b uuid := coalesce(public.my_branch(), CASE WHEN public.my_role() = 'SUPER_ADMIN' THEN (SELECT id FROM public.branches_partners WHERE code = 'JKT') END);$b$);
SELECT pg_temp._ganti('inventaris_add', $a$b uuid := public.my_branch();$a$, $b$b uuid := coalesce(public.my_branch(), CASE WHEN public.my_role() = 'SUPER_ADMIN' THEN (SELECT id FROM public.branches_partners WHERE code = 'JKT') END);$b$);

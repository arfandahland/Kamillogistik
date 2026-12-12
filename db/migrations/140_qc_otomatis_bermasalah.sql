-- 140: Alur otomatis tanpa serah manual (arahan pemilik, 12 Des 2026).
--  - Barang lolos QC di gudang asal = stok siap kirim, otomatis terlihat Kepala Operasional (tanpa "serahkan ke petugas lain").
--  - QC RUSAK atau KURANG = otomatis membuka kendala (stok barang bermasalah); tidak bisa masuk manifest sampai kendala selesai.
--  - ops_stok(): stok siap kirim dan stok bermasalah untuk Kepala Operasional.

CREATE OR REPLACE FUNCTION pg_temp.ganti2(p_name text, p_dari text, p_ke text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; d text; o oid;
BEGIN
  SELECT count(*), min(p.oid) INTO n, o FROM pg_proc p WHERE p.proname = p_name AND p.pronamespace = 'public'::regnamespace;
  IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % ditemukan % kali (harus 1).', p_name, n; END IF;
  d := pg_get_functiondef(o);
  IF position(p_ke IN d) > 0 THEN RETURN; END IF;
  IF position(p_dari IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', p_name, p_dari; END IF;
  EXECUTE replace(d, p_dari, p_ke);
END $$;

-- QC tidak lolos -> kendala otomatis.
SELECT pg_temp.ganti2('gudang_asal_proses',
  'PERFORM public.log_audit(''gudang_asal_proses''',
  'IF p_qc IN (''RUSAK'',''KURANG'') AND NOT EXISTS (SELECT 1 FROM public.shipment_issues WHERE shipment_id = s.id AND kind = ''RUSAK'' AND status = ''OPEN'') THEN
    INSERT INTO public.shipment_issues(shipment_id, kind, note, status_at_open, opened_by)
    VALUES (s.id, ''RUSAK'', ''QC gudang asal: '' || CASE p_qc WHEN ''RUSAK'' THEN ''barang rusak'' ELSE ''jumlah barang kurang'' END || coalesce('' - '' || nullif(trim(p_catatan), ''''), ''''), s.status, auth.uid());
    PERFORM public.manifest_log(s.id, s.status, NULL, ''Ada kendala: barang rusak atau kurang (hasil QC). Masuk stok bermasalah.'');
  END IF;
  PERFORM public.log_audit(''gudang_asal_proses''');

-- Stok Kepala Gudang: kelompok baru "bermasalah".
SELECT pg_temp.ganti2('gudang_stok',
  'WHEN s.origin_id = b AND s.status = ''SORTED_INVOICED'' AND s.manifest_id IS NULL THEN ''menunggu_ops''',
  'WHEN EXISTS (SELECT 1 FROM public.shipment_issues zi WHERE zi.shipment_id = s.id AND zi.status = ''OPEN'') THEN ''bermasalah''
          WHEN s.origin_id = b AND s.status = ''SORTED_INVOICED'' AND s.manifest_id IS NULL THEN ''menunggu_ops''');

-- Penanda tugas: resi berkendala tidak dihitung siap muat.
SELECT pg_temp.ganti2('menu_tertunda',
  'AND s.origin_qc_status IS NOT NULL;',
  'AND s.origin_qc_status IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.shipment_issues zi WHERE zi.shipment_id = s.id AND zi.status = ''OPEN'');');

CREATE OR REPLACE FUNCTION public.ops_stok() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid := public.my_branch();
BEGIN
  PERFORM public.require_role(ARRAY['KEPALA_OPS','SUPER_ADMIN','OWNER']);
  RETURN jsonb_build_object(
    'siap', coalesce((SELECT jsonb_agg(to_jsonb(z) ORDER BY z."urut" DESC) FROM (
      SELECT s.id, s.resi_no AS "resiNo", s.receiver_name AS receiver, d.city AS tujuan,
        (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id)::int AS koli,
        (SELECT coalesce(sum(i.weight_kg), 0) FROM public.shipment_items i WHERE i.shipment_id = s.id) AS kg,
        (SELECT w.name FROM public.warehouses w WHERE w.id = s.origin_warehouse_id) AS gudang,
        s.origin_qc_at AS "urut"
      FROM public.shipments s JOIN public.branches_partners d ON d.id = s.dest_id
      WHERE (b IS NULL OR s.origin_id = b) AND s.closed_at IS NULL AND s.status = 'SORTED_INVOICED' AND s.manifest_id IS NULL
        AND s.origin_qc_status = 'LOLOS'
        AND NOT EXISTS (SELECT 1 FROM public.shipment_issues zi WHERE zi.shipment_id = s.id AND zi.status = 'OPEN')
      ORDER BY s.origin_qc_at DESC LIMIT 100) z), '[]'::jsonb),
    'bermasalah', coalesce((SELECT jsonb_agg(to_jsonb(z) ORDER BY z."urut" DESC) FROM (
      SELECT s.id, s.resi_no AS "resiNo", s.receiver_name AS receiver, d.city AS tujuan, s.status,
        (SELECT x.note FROM public.shipment_issues x WHERE x.shipment_id = s.id AND x.status = 'OPEN' ORDER BY x.opened_at DESC LIMIT 1) AS catatan,
        (SELECT max(x.opened_at) FROM public.shipment_issues x WHERE x.shipment_id = s.id AND x.status = 'OPEN') AS "urut"
      FROM public.shipments s JOIN public.branches_partners d ON d.id = s.dest_id
      WHERE (b IS NULL OR s.origin_id = b OR s.dest_id = b) AND s.closed_at IS NULL
        AND EXISTS (SELECT 1 FROM public.shipment_issues zi WHERE zi.shipment_id = s.id AND zi.status = 'OPEN')
      ORDER BY 7 DESC LIMIT 100) z), '[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.ops_stok() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ops_stok() TO authenticated;

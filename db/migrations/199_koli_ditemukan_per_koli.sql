-- 199 (arahan pemilik, 21 Des 2026): pemisahan barang per koli saat tiba.
-- Saat bongkar, resi yang kolinya tiba sebagian: koli yang tiba dan yang belum dipisah per koli.
--  * Riwayat resi mencatat "x dari y koli tiba" (bukan hanya "tertinggal").
--  * Kepala Gudang bisa menandai KOLI TERTENTU yang ditemukan menyusul (pindai/ketik kode koli) tanpa menyelesaikan seluruh manifest.
--    Resi yang kolinya sudah lengkap otomatis lanjut ke gudang (AT_DEST_HUB); resi lain tetap tertahan.
--    Kasus selisih tertutup sendiri bila semua koli sudah ada.
-- Nomor resi tetap satu (koli per manifest, bukan resi anak).
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan di %', n; END IF;
  EXECUTE replace(d, a, b);
END $$;

SELECT pg_temp._ganti('manifest_finish_unload',
  $a$'Gagal Terkirim (Barang Tertinggal) · ' || dname, auth.uid());$a$,
  $b$'Gagal Terkirim (Barang Tertinggal) · ' || dname || ' · ' ||
    (SELECT count(*) FILTER (WHERE mi.unload_scanned_at IS NOT NULL) FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = p_id AND i.shipment_id = s.id) || ' dari ' ||
    (SELECT count(*) FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = p_id AND i.shipment_id = s.id) || ' koli tiba', auth.uid());$b$);

CREATE OR REPLACE FUNCTION public.manifest_koli_ditemukan(p_case uuid, p_barcodes text[], p_note text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE d public.discrepancy_cases; m public.manifests; dname text; c text; n int := 0; lengkap int := 0; sisa int; s record; ids uuid[];
BEGIN
  PERFORM public.require_role(ARRAY['HUB_MANAGER']);
  SELECT * INTO d FROM public.discrepancy_cases WHERE id = p_case FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Kasus selisih tidak ditemukan.'; END IF;
  SELECT * INTO m FROM public.manifests WHERE id = d.manifest_id;
  IF m.dest_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Kasus ini bukan untuk gudang Anda.' USING ERRCODE = '42501'; END IF;
  IF d.status = 'RESOLVED' THEN RAISE EXCEPTION 'Kasus ini sudah diselesaikan.'; END IF;
  IF coalesce(length(trim(p_note)), 0) < 3 THEN RAISE EXCEPTION 'Isi catatan (di mana koli ditemukan).'; END IF;
  IF p_barcodes IS NULL OR cardinality(p_barcodes) = 0 THEN RAISE EXCEPTION 'Isi kode koli yang ditemukan.'; END IF;
  SELECT name INTO dname FROM public.branches_partners WHERE id = m.dest_id;
  FOREACH c IN ARRAY p_barcodes LOOP
    c := upper(regexp_replace(trim(coalesce(c, '')), '[\s_./\\]+', '-', 'g'));
    CONTINUE WHEN c = '';
    UPDATE public.manifest_items mi SET unload_scanned_at = now()
      FROM public.shipment_items i WHERE i.id = mi.shipment_item_id AND mi.manifest_id = d.manifest_id AND i.barcode = c AND mi.unload_scanned_at IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'Koli % tidak termasuk koli yang belum tiba di manifest ini.', c; END IF;
    n := n + 1;
  END LOOP;
  IF n = 0 THEN RAISE EXCEPTION 'Isi kode koli yang ditemukan.'; END IF;
  FOR s IN SELECT sh.id FROM public.shipments sh WHERE sh.manifest_id = d.manifest_id AND sh.status = 'ARRIVED_DEST_PORT'
      AND NOT EXISTS (SELECT 1 FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id
        WHERE mi.manifest_id = d.manifest_id AND i.shipment_id = sh.id AND mi.unload_scanned_at IS NULL) FOR UPDATE LOOP
    UPDATE public.shipments SET status = 'AT_DEST_HUB', current_holder_user_id = auth.uid(), tertinggal_at = NULL, tertinggal_note = NULL WHERE id = s.id;
    PERFORM public.manifest_log(s.id, 'AT_DEST_HUB', dname, 'Semua koli sudah tiba (koli menyusul ditemukan) · ' || trim(p_note));
    lengkap := lengkap + 1;
  END LOOP;
  SELECT count(*) INTO sisa FROM public.manifest_items WHERE manifest_id = d.manifest_id AND unload_scanned_at IS NULL;
  IF sisa = 0 THEN
    UPDATE public.discrepancy_cases SET status = 'RESOLVED', resolution_note = coalesce(resolution_note, '') || ' | Semua koli ditemukan: ' || trim(p_note) WHERE id = p_case;
  ELSE
    UPDATE public.discrepancy_cases dc SET found = LEAST(dc.expected - 1, dc.found + n), resolution_note = coalesce(resolution_note, '') || ' | ' || n || ' koli ditemukan: ' || trim(p_note) WHERE id = p_case;
  END IF;
  PERFORM public.log_audit('manifest_koli_ditemukan', 'discrepancy_cases', p_case, NULL, jsonb_build_object('koli', n, 'resiLengkap', lengkap, 'sisaKoli', sisa));
  RETURN jsonb_build_object('koli', n, 'resiLengkap', lengkap, 'sisaKoli', sisa, 'selesai', sisa = 0);
END $$;
REVOKE ALL ON FUNCTION public.manifest_koli_ditemukan(uuid, text[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_koli_ditemukan(uuid, text[], text) TO authenticated;

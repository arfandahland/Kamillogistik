-- 255: satu resi boleh dipecah per koli ke beberapa manifest (kontainer/kapal).
-- Tetap satu resi dan satu tagihan. Hanya resi bertanda extra.pecah yang berperilaku beda;
-- resi lain berjalan persis seperti sebelumnya. Status resi = koli yang paling tertinggal.

-- Resi yang ada di sebuah manifest (utuh lewat manifest_id, atau sebagian lewat koli).
CREATE FUNCTION public._resi_di(p_manifest uuid) RETURNS SETOF uuid LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT s.id FROM public.shipments s WHERE s.manifest_id = p_manifest
  UNION
  SELECT s.id FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id
    JOIN public.shipments s ON s.id = i.shipment_id
   WHERE mi.manifest_id = p_manifest AND s.extra ? 'pecah'
$$;
-- Koli yang belum masuk manifest mana pun pada perjalanan yang sedang berjalan.
CREATE FUNCTION public._koli_sisa(p_shipment uuid) RETURNS int LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT count(*)::int FROM public.shipment_items i JOIN public.shipments s ON s.id = i.shipment_id
   WHERE i.shipment_id = p_shipment AND NOT EXISTS (
     SELECT 1 FROM public.manifest_items mi JOIN public.manifests m ON m.id = mi.manifest_id
      WHERE mi.shipment_item_id = i.id AND m.origin_id = coalesce(s.leg_from_id, s.origin_id))
$$;
-- Bagian resi yang dibawa sebuah manifest (menurut berat; menurut jumlah koli bila ada berat kosong).
CREATE FUNCTION public._porsi(p_shipment uuid, p_manifest uuid) RETURNS numeric LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT CASE WHEN NOT coalesce((SELECT s.extra ? 'pecah' FROM public.shipments s WHERE s.id = p_shipment), false) THEN 1
    ELSE (SELECT CASE WHEN bool_and(coalesce(i.weight_kg, 0) > 0)
              THEN coalesce(sum(i.weight_kg) FILTER (WHERE mi.id IS NOT NULL), 0) / sum(i.weight_kg)
              ELSE count(mi.id)::numeric / nullif(count(*), 0) END
            FROM public.shipment_items i LEFT JOIN public.manifest_items mi ON mi.shipment_item_id = i.id AND mi.manifest_id = p_manifest
           WHERE i.shipment_id = p_shipment) END
$$;

-- Hitung ulang status dan manifest utama resi pecahan dari posisi tiap kolinya.
CREATE FUNCTION public._resi_selaraskan(p_shipment uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.shipments; lvl int; utama uuid; ada int; st public.shipments.status%TYPE;
BEGIN
  SELECT * INTO s FROM public.shipments WHERE id = p_shipment FOR UPDATE;
  IF NOT FOUND OR NOT coalesce(s.extra ? 'pecah', false) THEN RETURN; END IF;
  WITH k AS (
    SELECT i.id, x.mid, x.dibuat, coalesce(x.lv, 1) AS lv FROM public.shipment_items i
    LEFT JOIN LATERAL (
      SELECT m.id AS mid, m.created_at AS dibuat, CASE m.status::text WHEN 'SEALED' THEN 2 WHEN 'IN_TRANSIT' THEN 3 WHEN 'ARRIVED' THEN 4
               WHEN 'UNLOADED' THEN CASE WHEN mi.unload_scanned_at IS NULL THEN 4 ELSE 5 END ELSE 1 END AS lv
        FROM public.manifest_items mi JOIN public.manifests m ON m.id = mi.manifest_id
       WHERE mi.shipment_item_id = i.id AND m.origin_id = coalesce(s.leg_from_id, s.origin_id)
       ORDER BY m.created_at DESC LIMIT 1) x ON true
    WHERE i.shipment_id = s.id)
  SELECT min(lv), count(mid), (SELECT mid FROM k WHERE mid IS NOT NULL ORDER BY lv, dibuat LIMIT 1) INTO lvl, ada, utama FROM k;
  IF ada = 0 THEN
    UPDATE public.shipments SET manifest_id = NULL, extra = extra - 'pecah' WHERE id = s.id;
    RETURN;
  END IF;
  st := s.status;
  IF s.status::text IN ('SORTED_INVOICED','LOADED','IN_TRANSIT_SEA','ARRIVED_DEST_PORT','AT_DEST_HUB') THEN
    st := (ARRAY['SORTED_INVOICED','LOADED','IN_TRANSIT_SEA','ARRIVED_DEST_PORT','AT_DEST_HUB'])[lvl];
  END IF;
  IF st IS DISTINCT FROM s.status OR utama IS DISTINCT FROM s.manifest_id THEN
    UPDATE public.shipments SET status = st, manifest_id = utama WHERE id = s.id;
  END IF;
END $$;
CREATE FUNCTION public._pecah_dari_koli() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public._resi_selaraskan(i.shipment_id) FROM public.shipment_items i
   WHERE i.id = CASE WHEN TG_OP = 'DELETE' THEN OLD.shipment_item_id ELSE NEW.shipment_item_id END;
  RETURN NULL;
END $$;
CREATE FUNCTION public._pecah_dari_manifest() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public._resi_selaraskan(x.sid) FROM (
    SELECT DISTINCT i.shipment_id AS sid FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id
      JOIN public.shipments s ON s.id = i.shipment_id WHERE mi.manifest_id = NEW.id AND s.extra ? 'pecah') x;
  RETURN NULL;
END $$;
-- Ditunda sampai akhir transaksi supaya urutan pembaruan di fungsi lama tidak berpengaruh.
CREATE CONSTRAINT TRIGGER pecah_koli_selaras AFTER INSERT OR UPDATE OR DELETE ON public.manifest_items
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public._pecah_dari_koli();
CREATE CONSTRAINT TRIGGER pecah_manifest_selaras AFTER UPDATE OF status ON public.manifests
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public._pecah_dari_manifest();
REVOKE ALL ON FUNCTION public._resi_di(uuid), public._koli_sisa(uuid), public._porsi(uuid, uuid), public._resi_selaraskan(uuid), public._pecah_dari_koli(), public._pecah_dari_manifest() FROM PUBLIC, anon, authenticated;

CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;

-- Semua daftar "resi di manifest ini" ikut memuat resi pecahan.
DO $$
DECLARE n text; d text; lama text; o regprocedure;
BEGIN
  FOREACH n IN ARRAY ARRAY['_handover_tutup_saat_manifest','depo_inbound','depo_outbound','driver_manifest_saya','manifest_arrive','manifest_depart',
    'manifest_depart_check','manifest_finish_unload','manifest_get','manifest_gudang_hitung','manifest_gudang_scan','manifest_handover_accept',
    'manifest_handover_start','manifest_koli_ditemukan','manifest_list','manifest_revise_eta','manifest_scan_unload','manifest_seal',
    'manifest_set_sj_tujuan','manifest_unload_resi','manifest_unseal','ops_driver_papan','ops_tugas_serah','owner_map','pic_manifest_saya',
    'pic_sortir_hitung','pic_sortir_scan','pic_terima_manifest','sj_buat','sj_siap','sopir_dashboard'] LOOP
    SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
    lama := pg_get_functiondef(o);
    d := regexp_replace(lama, '\m(s|sh|x)\.manifest_id = (p_id|m\.id|d\.manifest_id|NEW\.id)\M', '\1.id IN (SELECT _rd.idr FROM public._resi_di(\2) _rd(idr))', 'g');
    d := regexp_replace(d, 'FROM public\.shipments WHERE manifest_id = (p_id|m\.id)\M', 'FROM public.shipments WHERE id IN (SELECT _rd.idr FROM public._resi_di(\1) _rd(idr))', 'g');
    IF d = lama THEN RAISE EXCEPTION 'Tidak ada yang diganti di %', n; END IF;
    EXECUTE d;
  END LOOP;
END $$;

-- Serah terima per resi dilewati untuk resi pecahan (dua bagiannya bisa di tangan berbeda);
-- tanggung jawab tetap tercatat di tingkat manifest.
SELECT pg_temp._ganti('manifest_handover_start', 'public._resi_di(p_id) _rd(idr)) LOOP', 'public._resi_di(p_id) _rd(idr)) AND NOT coalesce(extra ? ''pecah'', false) LOOP');
SELECT pg_temp._ganti('manifest_finish_unload', 'UPDATE public.manifests SET perlu_gudang',
  'IF r <> ''DEPO'' THEN UPDATE public.shipments SET current_holder_user_id = auth.uid() WHERE id IN (SELECT _rd.idr FROM public._resi_di(p_id) _rd(idr)) AND extra ? ''pecah''; END IF;
  UPDATE public.manifests SET perlu_gudang');
SELECT pg_temp._ganti('manifest_set_sj_tujuan', 'public.resi_jenis_kapal(s) <> p_tujuan', 'public.resi_jenis_kapal(s) <> p_tujuan AND NOT coalesce(s.extra ? ''pecah'', false)');

-- Tampilan per manifest memakai koli yang benar-benar ada di manifest itu.
SELECT pg_temp._ganti('manifest_get', '''basis'', (SELECT c.billing_basis', '''koliTotal'', (SELECT count(*) FROM public.shipment_items i2 WHERE i2.shipment_id = s.id), ''basis'', (SELECT c.billing_basis');
SELECT pg_temp._ganti('sj_detail', 'FROM public.shipment_items i WHERE i.shipment_id = h.id),
              ''kg''', 'FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = m.id AND i.shipment_id = h.id),
              ''kg''');
SELECT pg_temp._ganti('sj_detail', 'coalesce(sum(i.weight_kg), 0) FROM public.shipment_items i WHERE i.shipment_id = h.id)',
  'coalesce(sum(i.weight_kg), 0) FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = m.id AND i.shipment_id = h.id)');
SELECT pg_temp._ganti('sj_detail', 'FROM public.shipments h WHERE h.manifest_id = m.id', 'FROM public.shipments h WHERE h.id IN (SELECT _rd.idr FROM public._resi_di(m.id) _rd(idr))');
SELECT pg_temp._ganti('kapal_ringkas', '''resi'', (SELECT count(*) FROM public.shipments sh WHERE sh.manifest_id = m.id),
            ''kg'', (SELECT coalesce(sum(sh.berat_tagih_kg), 0) FROM public.shipments sh WHERE sh.manifest_id = m.id),',
  '''resi'', (SELECT count(*) FROM public._resi_di(m.id)),
            ''kg'', (SELECT coalesce(round(sum(sh.berat_tagih_kg * public._porsi(sh.id, m.id)), 1), 0) FROM public.shipments sh WHERE sh.id IN (SELECT _rd.idr FROM public._resi_di(m.id) _rd(idr))),');
SELECT pg_temp._ganti('kapal_ringkas', '''resi'', (SELECT count(*) FROM public.shipments sh WHERE sh.manifest_id = m.id)) ORDER BY', '''resi'', (SELECT count(*) FROM public._resi_di(m.id))) ORDER BY');

-- Pendapatan per manifest dan laporan laba: ikut tagihan Kasir, resi pecahan dibagi menurut berat koli.
CREATE OR REPLACE FUNCTION public.manifest_revenue(p_id uuid) RETURNS bigint LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce(round(sum(i.total::numeric * public._porsi(s.id, p_id) / (1 + (SELECT count(*) FROM public.shipment_legs l WHERE l.shipment_id = s.id)))), 0)::bigint
  FROM public._resi_di(p_id) r(id)
  JOIN public.shipments s ON s.id = r.id
  JOIN public._tagihan_semua i ON i.shipment_id = s.id AND i.status <> 'VOID';
$$;
SELECT pg_temp._ganti('profit_report', 'JOIN public.invoices i ON', 'JOIN public._tagihan_semua i ON');
SELECT pg_temp._ganti('profit_report', 'sum(coalesce(r.pendapatan, 0) / (SELECT count(*) FROM share s2 WHERE s2.sid = sh.sid))::bigint',
  'sum(CASE WHEN EXISTS (SELECT 1 FROM public.shipments sp WHERE sp.id = sh.sid AND sp.extra ? ''pecah'') THEN round(coalesce(r.pendapatan, 0) * public._porsi(sh.sid, sh.mid)) ELSE coalesce(r.pendapatan, 0) / (SELECT count(*) FROM share s2 WHERE s2.sid = sh.sid) END)::bigint');

-- Kendala terbuka diperiksa langsung saat memuat; penyelarasan resi pecahan tidak boleh terhenti olehnya.
SELECT pg_temp._ganti('shipment_issue_guard', 'IF NEW.manifest_id IS NOT NULL AND NEW.manifest_id IS DISTINCT FROM OLD.manifest_id',
  'IF NEW.manifest_id IS NOT NULL AND NOT coalesce(NEW.extra ? ''pecah'', false) AND NEW.manifest_id IS DISTINCT FROM OLD.manifest_id');

CREATE OR REPLACE FUNCTION public.resi_siap_muat(s public.shipments) RETURNS boolean LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT s.status = 'SORTED_INVOICED' AND (s.manifest_id IS NULL OR coalesce(s.extra ? 'pecah', false) AND public._koli_sisa(s.id) > 0)
     AND (s.origin_qc_status = 'LOLOS' OR s.leg_from_id IS NOT NULL)
$$;
SELECT pg_temp._ganti('manifest_siap_muat', 's.manifest_id IS NULL', '(s.manifest_id IS NULL OR coalesce(s.extra ? ''pecah'', false) AND public._koli_sisa(s.id) > 0)');
SELECT pg_temp._ganti('manifest_candidates', 's.manifest_id IS NULL', '(s.manifest_id IS NULL OR coalesce(s.extra ? ''pecah'', false) AND public._koli_sisa(s.id) > 0)');
SELECT pg_temp._ganti('manifest_candidates', 'public.resi_jenis_kapal(s) = m.sj_tujuan', 'public.resi_jenis_kapal(s) = m.sj_tujuan OR coalesce(s.extra ? ''pecah'', false)');
SELECT pg_temp._ganti('manifest_candidates', '''items'', (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id),',
  '''items'', CASE WHEN s.extra ? ''pecah'' THEN public._koli_sisa(s.id) ELSE (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id) END,
      ''koliTotal'', (SELECT count(*) FROM public.shipment_items i WHERE i.shipment_id = s.id),');

-- Muat semua, sebagian (p_qty koli), atau satu koli yang dipindai (p_per_koli).
DROP FUNCTION public.manifest_add(uuid, text);
CREATE FUNCTION public.manifest_add(p_id uuid, p_code text, p_qty int DEFAULT NULL, p_per_koli boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; s public.shipments; c text := upper(regexp_replace(trim(coalesce(p_code, '')), '[\s_./\\]+', '-', 'g'));
  om public.manifests; koli uuid; total int; sisa int; ambil uuid[]; n int; kg numeric; pecah boolean;
BEGIN
  PERFORM public.require_role(ARRAY['MITRA_POS']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Manifest tidak ditemukan atau bukan dari gudang Anda.'; END IF;
  IF m.status <> 'OPEN' THEN RAISE EXCEPTION 'Manifest sudah disegel. Barang tidak bisa ditambah lagi.'; END IF;
  SELECT * INTO s FROM public.shipments WHERE resi_no = c FOR UPDATE;
  IF NOT FOUND THEN
    SELECT i.id INTO koli FROM public.shipment_items i WHERE i.barcode = c;
    SELECT sh.* INTO s FROM public.shipments sh WHERE sh.id = (SELECT i.shipment_id FROM public.shipment_items i WHERE i.id = koli) FOR UPDATE;
  END IF;
  IF s.id IS NULL THEN RAISE EXCEPTION 'Kode tidak dikenali. Pindai ulang atau periksa kodenya.'; END IF;
  IF p_per_koli AND koli IS NULL THEN RAISE EXCEPTION 'Untuk muat per koli, pindai barcode kolinya (bukan nomor resi).'; END IF;
  IF coalesce(s.leg_from_id, s.origin_id) IS DISTINCT FROM m.origin_id THEN RAISE EXCEPTION 'Resi ini bukan berasal dari gudang manifest ini.'; END IF;
  SELECT count(*) INTO total FROM public.shipment_items WHERE shipment_id = s.id;
  sisa := public._koli_sisa(s.id);
  pecah := coalesce(s.extra ? 'pecah', false);
  IF sisa = 0 THEN
    IF EXISTS (SELECT 1 FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = m.id AND i.shipment_id = s.id)
      THEN RAISE EXCEPTION 'Resi ini sudah ada di manifest ini.'; END IF;
    SELECT * INTO om FROM public.manifests WHERE id = s.manifest_id;
    RAISE EXCEPTION 'Resi ini sudah masuk manifest lain (%).', om.code;
  END IF;
  IF s.manifest_id IS NOT NULL AND NOT pecah THEN
    IF s.manifest_id = m.id THEN RAISE EXCEPTION 'Resi ini sudah ada di manifest ini.'; END IF;
    SELECT * INTO om FROM public.manifests WHERE id = s.manifest_id;
    RAISE EXCEPTION 'Resi ini sudah masuk manifest lain (%).', om.code;
  END IF;
  IF s.dest_id IS DISTINCT FROM m.dest_id THEN
    IF pecah THEN RAISE EXCEPTION 'Semua bagian satu resi harus ke tujuan yang sama. Pilih manifest ke kota %.', (SELECT city FROM public.branches_partners WHERE id = s.dest_id); END IF;
    IF s.final_dest_id IS NOT DISTINCT FROM m.dest_id THEN
      UPDATE public.shipments SET extra = jsonb_set(coalesce(extra, '{}'::jsonb), '{rutaAsal}', jsonb_build_object('dest', dest_id, 'final', final_dest_id)), dest_id = m.dest_id, final_dest_id = NULL WHERE id = s.id;
    ELSIF EXISTS (SELECT 1 FROM public.branches_partners d WHERE d.id = s.dest_id AND d.transit_hub_id = m.dest_id) AND coalesce(s.extra->>'fclLangsung','') <> 'true' THEN
      UPDATE public.shipments SET extra = jsonb_set(coalesce(extra, '{}'::jsonb), '{rutaAsal}', jsonb_build_object('dest', dest_id, 'final', final_dest_id)), final_dest_id = coalesce(final_dest_id, dest_id), dest_id = m.dest_id WHERE id = s.id;
    ELSE
      RAISE EXCEPTION 'Resi ini ke kota %, bukan tujuan manifest ini dan bukan lewat kota itu.', (SELECT city FROM public.branches_partners WHERE id = s.dest_id); END IF;
  END IF;
  IF s.mode <> m.mode THEN RAISE EXCEPTION 'Jalur resi ini % sedangkan manifest ini %.', lower(s.mode), lower(m.mode); END IF;
  IF m.mode = 'LAUT' THEN
    IF m.sj_tujuan IS NULL THEN UPDATE public.manifests SET sj_tujuan = public.resi_jenis_kapal(s), seal_no = CASE WHEN public.resi_jenis_kapal(s) = 'CURAH' THEN NULL ELSE seal_no END WHERE id = m.id;
    ELSIF m.sj_tujuan <> public.resi_jenis_kapal(s) AND NOT pecah THEN
      RAISE EXCEPTION 'Resi ini untuk kapal %, sedangkan manifest ini untuk kapal %. Buat manifest terpisah.', lower(public.resi_jenis_kapal(s)), lower(m.sj_tujuan); END IF;
  END IF;
  IF s.status <> 'SORTED_INVOICED' OR NOT (s.origin_qc_status = 'LOLOS' OR s.leg_from_id IS NOT NULL) THEN RAISE EXCEPTION 'Resi ini belum siap dimuat. Barang harus sudah ditimbang. Status sekarang %.', s.status; END IF;
  IF EXISTS (SELECT 1 FROM public.shipment_issues x WHERE x.shipment_id = s.id AND x.status = 'OPEN') THEN
    RAISE EXCEPTION 'Resi ini masih punya kendala yang belum diselesaikan, belum bisa masuk manifest.'; END IF;
  IF p_per_koli THEN
    IF EXISTS (SELECT 1 FROM public.manifest_items mi JOIN public.manifests x ON x.id = mi.manifest_id WHERE mi.shipment_item_id = koli AND x.origin_id = m.origin_id) THEN
      RAISE EXCEPTION 'Koli ini sudah dimuat.'; END IF;
    ambil := ARRAY[koli];
  ELSE
    IF p_qty IS NOT NULL AND (p_qty < 1 OR p_qty > sisa) THEN RAISE EXCEPTION 'Jumlah koli harus antara 1 dan %.', sisa; END IF;
    SELECT array_agg(y.id) INTO ambil FROM (
      SELECT i.id FROM public.shipment_items i WHERE i.shipment_id = s.id AND NOT EXISTS (
        SELECT 1 FROM public.manifest_items mi JOIN public.manifests x ON x.id = mi.manifest_id WHERE mi.shipment_item_id = i.id AND x.origin_id = m.origin_id)
      ORDER BY i.barcode LIMIT coalesce(p_qty, sisa)) y;
  END IF;
  n := coalesce(array_length(ambil, 1), 0);
  IF pecah OR n < total THEN
    UPDATE public.shipments SET extra = coalesce(extra, '{}'::jsonb) || '{"pecah": true}' WHERE id = s.id;
  END IF;
  INSERT INTO public.manifest_items(manifest_id, shipment_item_id) SELECT m.id, unnest(ambil);
  UPDATE public.shipments SET manifest_id = coalesce(manifest_id, m.id) WHERE id = s.id;
  SELECT coalesce(sum(weight_kg), 0) INTO kg FROM public.shipment_items WHERE id = ANY(ambil);
  PERFORM public.log_audit('manifest_add', 'manifests', m.id, NULL, jsonb_build_object('resi', s.resi_no, 'koli', n, 'dari', total));
  RETURN jsonb_build_object('resiNo', s.resi_no, 'items', n, 'kg', kg, 'sisa', sisa - n, 'total', total);
END $$;
REVOKE ALL ON FUNCTION public.manifest_add(uuid, text, int, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manifest_add(uuid, text, int, boolean) TO authenticated;

-- Keluarkan / hapus manifest: rute asal hanya dipulihkan bila tidak ada bagian resi di manifest lain.
SELECT pg_temp._ganti('manifest_remove', 'WHERE id = p_shipment AND manifest_id = p_id AND extra ? ''rutaAsal'';',
  'WHERE id = p_shipment AND extra ? ''rutaAsal'' AND NOT EXISTS (SELECT 1 FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE i.shipment_id = p_shipment);');
SELECT pg_temp._ganti('manifest_cancel', 'WHERE manifest_id = p_id AND extra ? ''rutaAsal'';',
  'WHERE manifest_id = p_id AND extra ? ''rutaAsal'' AND NOT EXISTS (SELECT 1 FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE i.shipment_id = shipments.id);');

-- Barang tertinggal pada resi pecahan: hanya koli yang tidak turun yang dilepas untuk dijadwalkan ulang.
SELECT pg_temp._ganti('tertinggal_jadwal_ulang', 'DELETE FROM public.manifest_items WHERE shipment_item_id IN (SELECT id FROM public.shipment_items WHERE shipment_id = p_id);',
  'DELETE FROM public.manifest_items mi WHERE mi.shipment_item_id IN (SELECT id FROM public.shipment_items WHERE shipment_id = p_id)
    AND (NOT coalesce(s.extra ? ''pecah'', false) OR mi.unload_scanned_at IS NULL AND EXISTS (SELECT 1 FROM public.manifests x WHERE x.id = mi.manifest_id AND x.status = ''UNLOADED''));');

-- PIC Depo: kontainer penuh, boleh pindahkan sebagian koli saja ke kapal curah.
DROP FUNCTION public.pic_pindah_curah(uuid, text, text);
CREATE FUNCTION public.pic_pindah_curah(p_id uuid, p_resi text, p_alasan text, p_qty int DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.manifests; s public.shipments; c text := upper(regexp_replace(trim(coalesce(p_resi, '')), '[\s_./\\]+', '-', 'g')); a text := nullif(trim(coalesce(p_alasan, '')), ''); n int; sisa int; di int; penuh boolean;
BEGIN
  PERFORM public.require_role(ARRAY['DEPO']);
  SELECT * INTO m FROM public.manifests WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR m.pic_user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Manifest ini tidak diserahkan kepada Anda.'; END IF;
  IF m.status <> 'SEALED' OR m.pic_diterima_at IS NULL THEN RAISE EXCEPTION 'Terima manifest dari Driver dulu. Pemindahan hanya bisa sebelum berlayar.'; END IF;
  IF m.mode <> 'LAUT' OR m.sj_tujuan IS DISTINCT FROM 'KONTAINER' THEN RAISE EXCEPTION 'Pemindahan ke kapal curah hanya untuk manifest kapal kontainer.'; END IF;
  IF coalesce(m.moda_detail->>'kunciAt', '') <> '' THEN RAISE EXCEPTION 'Kontainer sudah dikunci. Buka kunci dulu bila isinya perlu dikoreksi.'; END IF;
  IF length(coalesce(a, '')) < 10 THEN RAISE EXCEPTION 'Alasan pemindahan wajib diisi, minimal 10 huruf.'; END IF;
  IF c = '' THEN RAISE EXCEPTION 'Isi kode resi yang akan dipindah.'; END IF;
  SELECT * INTO s FROM public.shipments WHERE resi_no = c AND id IN (SELECT _rd.idr FROM public._resi_di(p_id) _rd(idr)) FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Resi % tidak ada di manifest ini.', c; END IF;
  SELECT count(*) INTO di FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id WHERE mi.manifest_id = p_id AND i.shipment_id = s.id;
  IF p_qty IS NOT NULL AND (p_qty < 1 OR p_qty > di) THEN RAISE EXCEPTION 'Jumlah koli harus antara 1 dan %.', di; END IF;
  penuh := coalesce(p_qty, di) = di;
  SELECT count(DISTINCT i.shipment_id) INTO sisa FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id
    WHERE mi.manifest_id = p_id AND i.shipment_id <> s.id;
  IF sisa = 0 AND penuh THEN RAISE EXCEPTION 'Ini satu-satunya resi di manifest. Pindahkan sebagian kolinya saja, atau minta Kasir membatalkan manifest.'; END IF;
  IF NOT penuh THEN UPDATE public.shipments SET extra = coalesce(extra, '{}'::jsonb) || '{"pecah": true}' WHERE id = s.id; END IF;
  DELETE FROM public.manifest_items WHERE manifest_id = p_id AND shipment_item_id IN (
    SELECT mi.shipment_item_id FROM public.manifest_items mi JOIN public.shipment_items i ON i.id = mi.shipment_item_id
     WHERE mi.manifest_id = p_id AND i.shipment_id = s.id ORDER BY i.barcode DESC LIMIT coalesce(p_qty, di));
  GET DIAGNOSTICS n = ROW_COUNT;
  UPDATE public.shipments SET manifest_id = CASE WHEN penuh AND NOT coalesce(extra ? 'pecah', false) THEN NULL ELSE manifest_id END,
    extra = coalesce(extra, '{}'::jsonb) || jsonb_build_object('jenisKapal', 'CURAH', 'dipindahDariKontainer', m.code)
  WHERE id = s.id;
  PERFORM public.manifest_log(s.id, s.status, NULL, 'Kontainer penuh: ' || n || ' koli dipindah ke kapal curah dari manifest ' || m.code || ' · ' || a);
  PERFORM public.log_audit('pic_pindah_curah', 'manifests', p_id, NULL, jsonb_build_object('resi', s.resi_no, 'koli', n, 'alasan', a));
  RETURN jsonb_build_object('resiNo', s.resi_no, 'koli', n, 'sisaResi', sisa);
END $$;
REVOKE ALL ON FUNCTION public.pic_pindah_curah(uuid, text, text, int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pic_pindah_curah(uuid, text, text, int) TO authenticated;

-- Lacak publik: rincian bagian untuk resi pecahan (tanpa data pribadi).
SELECT pg_temp._ganti('public_track_extra', '''podPhoto'', NULL::text,', '''podPhoto'', NULL::text,
    ''bagian'', CASE WHEN s.extra ? ''pecah'' AND s.status::text <> ''CANCELLED'' THEN (
      SELECT jsonb_agg(jsonb_build_object(''koli'', g.n, ''status'', g.st, ''kapal'', g.kapal, ''tiba'', g.eta) ORDER BY g.urut, g.eta)
      FROM (SELECT count(*) AS n, x.st, x.kapal, x.eta, x.urut FROM public.shipment_items i
            LEFT JOIN LATERAL (
              SELECT CASE m.status::text WHEN ''SEALED'' THEN ''LOADED'' WHEN ''IN_TRANSIT'' THEN ''IN_TRANSIT_SEA'' WHEN ''ARRIVED'' THEN ''ARRIVED_DEST_PORT''
                       WHEN ''UNLOADED'' THEN CASE WHEN mi.unload_scanned_at IS NULL THEN ''ARRIVED_DEST_PORT'' ELSE ''AT_DEST_HUB'' END ELSE ''SORTED_INVOICED'' END AS st,
                     CASE WHEN m.status::text <> ''OPEN'' THEN m.carrier_name END AS kapal, CASE WHEN m.status::text IN (''SEALED'',''IN_TRANSIT'') THEN m.eta END AS eta,
                     CASE m.status::text WHEN ''OPEN'' THEN 1 WHEN ''SEALED'' THEN 2 WHEN ''IN_TRANSIT'' THEN 3 WHEN ''ARRIVED'' THEN 4 ELSE 5 END AS urut
                FROM public.manifest_items mi JOIN public.manifests m ON m.id = mi.manifest_id
               WHERE mi.shipment_item_id = i.id AND m.origin_id = coalesce(s.leg_from_id, s.origin_id) ORDER BY m.created_at DESC LIMIT 1) y ON true
            CROSS JOIN LATERAL (SELECT coalesce(y.st, ''SORTED_INVOICED'') AS st, y.kapal, y.eta, coalesce(y.urut, 1) AS urut) x
            WHERE i.shipment_id = s.id GROUP BY x.st, x.kapal, x.eta, x.urut) g) END,');

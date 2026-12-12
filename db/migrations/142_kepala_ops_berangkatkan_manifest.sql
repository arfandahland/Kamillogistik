-- 142: Pemisahan tugas (arahan pemilik, 12 Des 2026). Keberangkatan manifest dan serah manifest ke sopir
-- di kota asal adalah tugas Kepala Operasional (KEPALA_OPS), bukan Kepala Gudang. Kepala Gudang tetap
-- menerima, membongkar, dan menyelesaikan kendala di kota tujuan. Kepala Ops hanya boleh MELIHAT resi dan
-- manifest di cabangnya (tulis tetap lewat fungsi yang memeriksa peran).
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

SELECT pg_temp.ganti2('manifest_visible', 'public.my_role() IN (''HUB_MANAGER'',''WAREHOUSE'') AND (m.origin_id', 'public.my_role() IN (''HUB_MANAGER'',''WAREHOUSE'',''KEPALA_OPS'') AND (m.origin_id');
SELECT pg_temp.ganti2('manifest_get', '''HUB_MANAGER'',''WAREHOUSE'',''CONTAINER_DRIVER''', '''HUB_MANAGER'',''WAREHOUSE'',''KEPALA_OPS'',''CONTAINER_DRIVER''');
SELECT pg_temp.ganti2('manifest_list', '''HUB_MANAGER'',''WAREHOUSE'',''CONTAINER_DRIVER''', '''HUB_MANAGER'',''WAREHOUSE'',''KEPALA_OPS'',''CONTAINER_DRIVER''');
SELECT pg_temp.ganti2('manifest_depart_check', '''DEPO'',''HUB_MANAGER'',''MV''', '''DEPO'',''HUB_MANAGER'',''KEPALA_OPS'',''MV''');
SELECT pg_temp.ganti2('manifest_depart', 'ARRAY[''HUB_MANAGER'',''MV'']', 'ARRAY[''KEPALA_OPS'',''MV'']');
SELECT pg_temp.ganti2('manifest_handover_start', 'ARRAY[''HUB_MANAGER'',''WAREHOUSE'',''CONTAINER_DRIVER'',''DRIVER'']', 'ARRAY[''KEPALA_OPS'',''HUB_MANAGER'',''WAREHOUSE'',''CONTAINER_DRIVER'',''DRIVER'']');
SELECT pg_temp.ganti2('manifest_handover_start', 'public.my_role() = ''HUB_MANAGER'' AND m.origin_id', 'public.my_role() = ''KEPALA_OPS'' AND m.origin_id');
SELECT pg_temp.ganti2('can_see', 'IN (''HUB_MANAGER'',''WAREHOUSE'',''MITRA_POS'',''DEPO'',''CS_SALES'',''FINANCE_CABANG'',''KEPALA_CABANG'')', 'IN (''HUB_MANAGER'',''WAREHOUSE'',''KEPALA_OPS'',''MITRA_POS'',''DEPO'',''CS_SALES'',''FINANCE_CABANG'',''KEPALA_CABANG'')');
-- Revisi perkiraan tiba juga urusan Kepala Operasional (pemegang jalannya muatan), bukan Kepala Gudang.
SELECT pg_temp.ganti2('manifest_revise_eta', 'ARRAY[''HUB_MANAGER'',''CONTAINER_DRIVER'',''DRIVER'']', 'ARRAY[''KEPALA_OPS'',''CONTAINER_DRIVER'',''DRIVER'']');
-- Serah per resi di dalam serah manifest dilakukan atas nama Kepala Operasional di cabangnya.
SELECT pg_temp.ganti2('start_handover', 'ARRAY[''SUPER_ADMIN'',''HUB_MANAGER'',''DRIVER'',''WAREHOUSE'',''CONTAINER_DRIVER'',''DRIVER'']', 'ARRAY[''SUPER_ADMIN'',''KEPALA_OPS'',''HUB_MANAGER'',''DRIVER'',''WAREHOUSE'',''CONTAINER_DRIVER'',''DRIVER'']');
SELECT pg_temp.ganti2('start_handover', 'public.my_role() = ''HUB_MANAGER'' AND public._lokasi_resi(s)', 'public.my_role() IN (''HUB_MANAGER'',''KEPALA_OPS'') AND public._lokasi_resi(s)');

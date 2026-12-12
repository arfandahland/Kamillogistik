-- 141: Dispatcher tidak dipakai (arahan pemilik, 12 Des 2026): hapus dari penanda tugas menu.
-- Pesanan jemput online sudah ditutup (128) dan armada dipegang Kepala Operasional.
CREATE OR REPLACE FUNCTION pg_temp.ganti2(p_name text, p_dari text, p_ke text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; d text; o oid;
BEGIN
  SELECT count(*), min(p.oid) INTO n, o FROM pg_proc p WHERE p.proname = p_name AND p.pronamespace = 'public'::regnamespace;
  IF n <> 1 THEN RAISE EXCEPTION 'Fungsi % ditemukan % kali (harus 1).', p_name, n; END IF;
  d := pg_get_functiondef(o);
  IF position(p_dari IN d) = 0 THEN RETURN; END IF;
  EXECUTE replace(d, p_dari, p_ke);
END $$;

SELECT pg_temp.ganti2('menu_tertunda',
  'ELSIF r IN (''DISPATCHER'',''CS_SALES'') THEN
    SELECT count(*) INTO n FROM public.pickup_requests WHERE status = ''BARU'';',
  'ELSIF r = ''CS_SALES'' THEN
    n := 0;');
SELECT pg_temp.ganti2('menu_tertunda', 'IN (''HUB_MANAGER'',''MITRA_POS'',''DEPO'',''KEPALA_CABANG'',''KEPALA_OPS'',''DISPATCHER'')', 'IN (''HUB_MANAGER'',''MITRA_POS'',''DEPO'',''KEPALA_CABANG'',''KEPALA_OPS'')');

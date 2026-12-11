-- Manifest cetak: tiap resi membawa nama pengirim dan isi barang (hanya tambah kolom di JSON, tanpa mengubah hak akses).
DO $$
DECLARE d text; o oid; dari text := '''receiver'', s.receiver_name,'; ke text := '''receiver'', s.receiver_name, ''sender'', s.sender_name, ''isi'', s.contents,';
BEGIN
  SELECT p.oid INTO o FROM pg_proc p WHERE p.proname = 'manifest_get' AND p.pronamespace = 'public'::regnamespace;
  d := pg_get_functiondef(o);
  IF position(ke IN d) > 0 THEN RETURN; END IF;
  IF position(dari IN d) = 0 THEN RAISE EXCEPTION 'Pola receiver tidak ditemukan di manifest_get'; END IF;
  EXECUTE replace(d, dari, ke);
END $$;

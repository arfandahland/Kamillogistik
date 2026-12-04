-- Daftar tagihan membawa nomor HP pengirim dan token invoice, agar pengingat WhatsApp bisa dikirim langsung dari daftar.
DO $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = 'staff_list_invoices';
  IF d IS NULL THEN RAISE EXCEPTION 'staff_list_invoices tidak ditemukan'; END IF;
  IF d LIKE '%''senderPhone''%' THEN RETURN; END IF;
  IF d NOT LIKE '%''customer'', s.sender_name,%' THEN RAISE EXCEPTION 'Pola staff_list_invoices berubah; sesuaikan migrasi ini'; END IF;
  EXECUTE replace(d, '''customer'', s.sender_name,', '''customer'', s.sender_name, ''senderPhone'', s.sender_phone, ''token'', i.public_token,');
END $$;

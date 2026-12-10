-- Pesan jemput online ditiadakan (arahan pemilik, 10 Des 2026): resi dicatat Kasir setelah barang ada.
-- Pelanggan anonim tidak lagi boleh memanggil public_pickup_request. Data pickup_requests lama tetap utuh.
REVOKE EXECUTE ON FUNCTION public.public_pickup_request(text,text,text,text,text,text,text,numeric,date,text,text) FROM anon, authenticated;

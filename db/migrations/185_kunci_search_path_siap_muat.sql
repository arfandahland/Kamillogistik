-- Peringatan keamanan Supabase (function_search_path_mutable): kunci search_path fungsi kolom hitung resi_siap_muat.
-- Isinya hanya membaca kolom baris yang diberikan, tanpa rujukan objek lain, jadi path kosong aman.
ALTER FUNCTION public.resi_siap_muat(public.shipments) SET search_path = '';

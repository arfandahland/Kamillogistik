-- 223: peringatan keamanan Supabase (function_search_path_mutable): kunci search_path fungsi pola URL landing.
ALTER FUNCTION public._landing_url_ok(text) SET search_path = '';

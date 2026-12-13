-- Satu definisi "siap muat": status SORTED_INVOICED, belum dimanifestkan, QC LOLOS (atau resi lanjutan/leg).
-- Dipakai manifest_candidates, manifest_siap_muat, dan kini menu_tertunda (sebelumnya menghitung semua yang sudah di-QC, termasuk tidak lolos).
CREATE OR REPLACE FUNCTION public.resi_siap_muat(s public.shipments)
RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT s.status = 'SORTED_INVOICED' AND s.manifest_id IS NULL
     AND (s.origin_qc_status = 'LOLOS' OR s.leg_from_id IS NOT NULL)
$$;
GRANT EXECUTE ON FUNCTION public.resi_siap_muat(public.shipments) TO authenticated;

DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.menu_tertunda'::regproc);
  n := replace(d, 's.status = ''SORTED_INVOICED'' AND s.manifest_id IS NULL AND s.origin_qc_status IS NOT NULL',
                  'public.resi_siap_muat(s)');
  IF n <> d THEN EXECUTE n; END IF;
END $$;

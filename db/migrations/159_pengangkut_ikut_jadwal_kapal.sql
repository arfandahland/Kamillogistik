-- 159: Nama pengangkut manifest yang terikat jadwal kapal selalu mengikuti nama kapal di jadwal.
-- Temuan simulasi: saat berlayar, nama pengangkut manifest berubah menjadi nama orang.
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.manifest_depart'::regproc);
  n := replace(d, 'carrier_name = coalesce(nullif(trim(p_carrier), ''''), carrier_name)',
    'carrier_name = coalesce((SELECT ss.vessel_name FROM public.sailing_schedules ss WHERE ss.id = m.schedule_id), nullif(trim(p_carrier), ''''), carrier_name)');
  IF n = d THEN RAISE EXCEPTION 'pola carrier_name tidak ditemukan di manifest_depart'; END IF;
  EXECUTE n;
END $$;

-- Perbaiki manifest yang sudah terlanjur: ikuti jadwal kapalnya.
UPDATE public.manifests m SET carrier_name = ss.vessel_name
  FROM public.sailing_schedules ss
 WHERE ss.id = m.schedule_id AND m.carrier_name IS DISTINCT FROM ss.vessel_name;
UPDATE public.vessel_voyages v SET vessel_name = m.carrier_name
  FROM public.manifests m WHERE v.manifest_id = m.id AND m.schedule_id IS NOT NULL AND v.vessel_name IS DISTINCT FROM m.carrier_name;

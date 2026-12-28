\set ON_ERROR_STOP on
-- 249: kendala memberi tahu Kepala Cabang asal dan tujuan, hilang saat selesai.
RESET ROLE;
DO $$
DECLARE s public.shipments; i uuid; u uuid;
BEGIN
  SELECT sh.* INTO s FROM public.shipments sh JOIN public.employee_profiles e ON e.branch_id = sh.dest_id AND e.role = 'KEPALA_CABANG' JOIN public.users p ON p.id = e.user_id AND p.status = 'ACTIVE'
    WHERE NOT EXISTS (SELECT 1 FROM public.shipment_issues z WHERE z.shipment_id = sh.id AND z.status = 'OPEN') LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'data uji: tidak ada resi menuju cabang berkepala'; END IF;
  SELECT e.user_id INTO u FROM public.employee_profiles e JOIN public.users p ON p.id = e.user_id AND p.status = 'ACTIVE' WHERE e.role = 'KEPALA_CABANG' AND e.branch_id = s.dest_id LIMIT 1;
  INSERT INTO public.shipment_issues(shipment_id, kind, note) VALUES (s.id, 'HOLD', 'uji kabar kepala cabang') RETURNING id INTO i;
  ASSERT (SELECT count(*) FROM public.peringatan_prioritas WHERE ref_id = i AND selesai_at IS NULL) = CASE WHEN s.origin_id = s.dest_id THEN 1 ELSE 2 END, 'asal dan tujuan diberi tahu';
  PERFORM set_config('request.jwt.claim.sub', u::text, true);
  ASSERT public.prioritas_saya()::text LIKE '%uji kabar kepala cabang%', 'Kepala Cabang melihat peringatan';
  UPDATE public.shipment_issues SET status = 'RESOLVED' WHERE id = i;
  ASSERT public.prioritas_saya()::text NOT LIKE '%uji kabar kepala cabang%', 'hilang setelah selesai';
  RAISE NOTICE 'KABAR KENDALA LOLOS';
END $$;

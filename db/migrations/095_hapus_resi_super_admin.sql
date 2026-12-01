-- 095: hapus resi permanen hanya untuk Super Admin. Kasir cukup membatalkan resi (shipment_cancel): invoice di-void dan resi berhenti diproses.
CREATE OR REPLACE FUNCTION public.shipment_delete_many(p_ids uuid[], p_reason text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; i uuid; msg text; ok int := 0; gagal jsonb := '[]'::jsonb;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN']);
  IF coalesce(length(btrim(p_reason)), 0) < 3 THEN RAISE EXCEPTION 'Isi alasan penghapusan (minimal 3 huruf).'; END IF;
  IF length(p_reason) > 300 THEN RAISE EXCEPTION 'Alasan terlalu panjang.'; END IF;
  IF p_ids IS NULL OR cardinality(p_ids) = 0 THEN RAISE EXCEPTION 'Pilih resi yang akan dihapus.'; END IF;
  IF cardinality(p_ids) > 200 THEN RAISE EXCEPTION 'Maksimal 200 resi sekali hapus.'; END IF;
  FOREACH i IN ARRAY p_ids LOOP
    msg := public._hapus_satu_resi(i, r, p_reason);
    IF msg IS NULL THEN ok := ok + 1; ELSE gagal := gagal || to_jsonb(msg); END IF;
  END LOOP;
  RETURN jsonb_build_object('terhapus', ok, 'ditolak', gagal);
END $$;

CREATE OR REPLACE FUNCTION public.shipment_delete_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text;
BEGIN
  r := public.require_role(ARRAY['SUPER_ADMIN']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', s.id, 'resi_no', s.resi_no, 'status', s.status, 'pengirim', s.sender_name, 'penerima', s.receiver_name,
      'tujuan', (SELECT name FROM public.branches_partners WHERE id = s.dest_id), 'dibuat', s.created_at,
      'bisa', (r = 'SUPER_ADMIN' OR (s.status IN ('CREATED','PICKED_UP','AT_ORIGIN_HUB','SORTED_INVOICED','CANCELLED') AND s.manifest_id IS NULL))) ORDER BY s.created_at DESC)
    FROM (SELECT * FROM public.shipments WHERE r = 'SUPER_ADMIN' OR origin_id = public.my_branch() ORDER BY created_at DESC LIMIT 1000) s), '[]'::jsonb);
END $$;


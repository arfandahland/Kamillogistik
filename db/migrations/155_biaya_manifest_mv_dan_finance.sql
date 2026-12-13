-- 155: biaya/HPP manifest dicatat dan dihapus hanya oleh Divisi MV (cabang asal) dan Finance. Super Admin, Kepala Gudang, Kasir tidak.
CREATE OR REPLACE FUNCTION public.manifest_cost_add(p_manifest uuid, p_kind text, p_amount bigint, p_vendor text, p_note text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; m public.manifests; cid uuid;
BEGIN
  r := public.require_role(ARRAY['FINANCE','MV']);
  SELECT * INTO m FROM public.manifests WHERE id = p_manifest;
  IF NOT FOUND THEN RAISE EXCEPTION 'Manifest tidak ditemukan.'; END IF;
  IF r = 'MV' AND m.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Biaya hanya dicatat oleh Divisi MV cabang asal manifest atau Finance.' USING ERRCODE = '42501'; END IF;
  IF p_kind NOT IN ('KAPAL','ARMADA','PELABUHAN','BONGKAR_MUAT','LAINNYA') THEN RAISE EXCEPTION 'Jenis biaya tidak dikenal.'; END IF;
  IF p_amount IS NULL OR p_amount <= 0 THEN RAISE EXCEPTION 'Isi jumlah biaya (lebih dari nol).'; END IF;
  IF length(coalesce(p_vendor, '')) > 120 OR length(coalesce(p_note, '')) > 300 THEN RAISE EXCEPTION 'Keterangan terlalu panjang.'; END IF;
  INSERT INTO public.manifest_costs(manifest_id, kind, amount, vendor, note, recorded_by) VALUES (p_manifest, p_kind, p_amount, nullif(trim(p_vendor), ''), nullif(trim(p_note), ''), auth.uid()) RETURNING id INTO cid;
  PERFORM public.log_audit('manifest_cost_add', 'manifest_costs', cid, NULL, jsonb_build_object('manifest', m.code, 'kind', p_kind, 'amount', p_amount));
  RETURN jsonb_build_object('id', cid);
END $$;

CREATE OR REPLACE FUNCTION public.manifest_cost_delete(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r text; c public.manifest_costs; m public.manifests;
BEGIN
  r := public.require_role(ARRAY['FINANCE','MV']);
  SELECT * INTO c FROM public.manifest_costs WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Biaya tidak ditemukan.'; END IF;
  SELECT * INTO m FROM public.manifests WHERE id = c.manifest_id;
  IF r = 'MV' AND m.origin_id IS DISTINCT FROM public.my_branch() THEN RAISE EXCEPTION 'Biaya hanya dikelola Divisi MV cabang asal manifest atau Finance.' USING ERRCODE = '42501'; END IF;
  DELETE FROM public.manifest_costs WHERE id = p_id;
  PERFORM public.log_audit('manifest_cost_delete', 'manifest_costs', p_id, jsonb_build_object('kind', c.kind, 'amount', c.amount, 'manifest', m.code), NULL);
  RETURN jsonb_build_object('ok', true);
END $$;

DO $$ DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.manifest_costs_get(uuid)'::regprocedure);
  IF position($p$'bolehCatat', r = 'MV',$p$ IN d) = 0 THEN RAISE EXCEPTION 'pola bolehCatat tidak ditemukan'; END IF;
  n := replace(d, $p$'bolehCatat', r = 'MV',$p$, $p$'bolehCatat', r IN ('FINANCE','MV'),$p$);
  EXECUTE n;
END $$;

-- 187: Satu pesanan/catatan depo boleh punya BANYAK resi (mis. satu pelanggan, beberapa penerima atau tujuan).
--      Resi pertama tetap menandai pesanan "Resi dibuat" (cara lama tidak berubah); resi berikutnya ditambahkan ke pesanan yang sama.
--      Satu resi hanya boleh milik satu pesanan.
CREATE TABLE IF NOT EXISTS public.depo_intake_resi (
  intake_id uuid NOT NULL REFERENCES public.depo_intakes(id) ON DELETE CASCADE,
  shipment_id uuid NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid,
  PRIMARY KEY (intake_id, shipment_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS depo_intake_resi_shipment_uniq ON public.depo_intake_resi(shipment_id);
ALTER TABLE public.depo_intake_resi ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.depo_intake_resi FROM PUBLIC, anon, authenticated;

INSERT INTO public.depo_intake_resi(intake_id, shipment_id, created_at, created_by)
SELECT i.id, i.shipment_id, coalesce(i.handled_at, now()), i.handled_by FROM public.depo_intakes i WHERE i.shipment_id IS NOT NULL
ON CONFLICT DO NOTHING;

DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.depo_intake_set'::regproc); n := d;
  -- resi tambahan boleh ditautkan walau pesanan sudah "Resi dibuat"; yang dibatalkan tetap tertutup
  n := replace(n, 'IF i.status IN (''RESI_DIBUAT'',''BATAL'') THEN RAISE EXCEPTION ''Catatan ini sudah selesai.''; END IF;',
    'IF i.status = ''BATAL'' OR (i.status = ''RESI_DIBUAT'' AND p_action <> ''RESI'') THEN RAISE EXCEPTION ''Catatan ini sudah selesai.''; END IF;');
  n := replace(n, 'UPDATE public.depo_intakes SET status = ''RESI_DIBUAT'', shipment_id = p_shipment, handled_by = auth.uid(), handled_at = now(), handle_note = coalesce(n, handle_note) WHERE id = p_id;',
    'IF EXISTS (SELECT 1 FROM public.depo_intake_resi l WHERE l.shipment_id = p_shipment AND l.intake_id <> p_id) THEN RAISE EXCEPTION ''Resi ini sudah terhubung ke pesanan lain.''; END IF;
    INSERT INTO public.depo_intake_resi(intake_id, shipment_id, created_by) VALUES (p_id, p_shipment, auth.uid()) ON CONFLICT DO NOTHING;
    UPDATE public.depo_intakes SET status = ''RESI_DIBUAT'', shipment_id = coalesce(shipment_id, p_shipment), handled_by = auth.uid(), handled_at = now(), handle_note = coalesce(n, handle_note) WHERE id = p_id;');
  IF n = d OR position('depo_intake_resi' in n) = 0 OR position('p_action <> ''RESI''' in n) = 0 THEN RAISE EXCEPTION 'pola depo_intake_set tidak ditemukan'; END IF;
  EXECUTE n;

  d := pg_get_functiondef('public.depo_intake_list'::regproc); n := d;
  n := replace(n, '(SELECT s.resi_no FROM public.shipments s WHERE s.id = i.shipment_id) AS "resiNo",',
    '(SELECT s.resi_no FROM public.shipments s WHERE s.id = i.shipment_id) AS "resiNo",
             (SELECT coalesce(jsonb_agg(jsonb_build_object(''id'', l.shipment_id, ''resiNo'', s2.resi_no) ORDER BY l.created_at), ''[]''::jsonb) FROM public.depo_intake_resi l JOIN public.shipments s2 ON s2.id = l.shipment_id WHERE l.intake_id = i.id) AS "resiSemua",');
  IF n = d OR position('resiSemua' in n) = 0 THEN RAISE EXCEPTION 'pola depo_intake_list tidak ditemukan'; END IF;
  EXECUTE n;
END $$;

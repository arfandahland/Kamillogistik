-- Arahan pemilik (Des 2026): gerbang bayar dan peringatan lunas tidak lagi mengunci pengantaran.
-- Belum lunas hanya diberi tanda (ditagih belakangan); fleksibel, tidak kaku.
CREATE OR REPLACE FUNCTION public._gate_bayar(p_shipment uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  RETURN;
END $$;
REVOKE ALL ON FUNCTION public._gate_bayar(uuid) FROM PUBLIC, anon, authenticated;

DO $$
DECLARE f text; o oid; d text; n int;
BEGIN
  FOREACH f IN ARRAY ARRAY['advance_shipment','vendor_link_deliver'] LOOP
    FOR o IN SELECT p.oid FROM pg_proc p WHERE p.proname = f AND p.pronamespace = 'public'::regnamespace LOOP
      d := pg_get_functiondef(o);
      IF position('Ongkir resi ini belum lunas' IN d) = 0 THEN CONTINUE; END IF;
      d := regexp_replace(d, 'RAISE EXCEPTION ''Ongkir resi ini belum lunas[^'']*''', 'NULL', 'g');
      EXECUTE d;
    END LOOP;
  END LOOP;
END $$;

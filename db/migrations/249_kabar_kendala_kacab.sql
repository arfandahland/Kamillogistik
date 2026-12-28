-- 249: kendala baru langsung memberi tahu Kepala Cabang asal dan tujuan lewat banner peringatan; selesai = banner hilang.
ALTER TABLE public.peringatan_prioritas DROP CONSTRAINT peringatan_prioritas_jenis_check;
ALTER TABLE public.peringatan_prioritas ADD CONSTRAINT peringatan_prioritas_jenis_check CHECK (jenis IN ('BYPASS_PIC', 'TERTINGGAL', 'KENDALA'));

-- shipment_id sengaja kosong (ref_id = kendala) supaya hapus permanen resi tidak tertahan kunci asing.
CREATE FUNCTION public._kabari_kendala() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE public.peringatan_prioritas SET selesai_at = now() WHERE jenis = 'KENDALA' AND ref_id = OLD.id AND selesai_at IS NULL;
    RETURN OLD;
  END IF;
  UPDATE public.peringatan_prioritas SET selesai_at = now() WHERE jenis = 'KENDALA' AND ref_id = NEW.id AND selesai_at IS NULL;
  IF NEW.status = 'OPEN' THEN
    INSERT INTO public.peringatan_prioritas(jenis, branch_id, ref_id, pesan, created_at)
    SELECT 'KENDALA', c.id, NEW.id, s.resi_no || ' · ' || public.issue_label(NEW.kind) || ': ' || left(NEW.note, 90), NEW.opened_at
    FROM public.shipments s CROSS JOIN LATERAL (SELECT DISTINCT x AS id FROM unnest(ARRAY[s.origin_id, s.dest_id]) x WHERE x IS NOT NULL) c
    WHERE s.id = NEW.shipment_id;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public._kabari_kendala() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER kendala_kabari_kacab AFTER INSERT OR UPDATE OF status ON public.shipment_issues FOR EACH ROW EXECUTE FUNCTION public._kabari_kendala();
CREATE TRIGGER kendala_tutup_kabar AFTER DELETE ON public.shipment_issues FOR EACH ROW EXECUTE FUNCTION public._kabari_kendala();

CREATE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $p$
DECLARE d text; o regprocedure;
BEGIN
  SELECT p.oid::regprocedure INTO o FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = n;
  d := pg_get_functiondef(o);
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'Pola tidak ditemukan di %: %', n, a; END IF;
  EXECUTE replace(d, a, b);
END $p$;
SELECT pg_temp._ganti('prioritas_saya', $a$'FINANCE','OWNER']);$a$, $b$'FINANCE','OWNER','KEPALA_CABANG']);$b$);
SELECT pg_temp._ganti('prioritas_saya', $a$(p.jenis = 'TERTINGGAL' AND$a$, $b$(p.jenis = 'KENDALA' AND r = 'KEPALA_CABANG') OR (p.jenis = 'TERTINGGAL' AND$b$);

-- Pembantu penyamar nama hanya dipakai dari dalam fungsi publik.
REVOKE ALL ON FUNCTION public._samar_nama(text) FROM PUBLIC, anon, authenticated;

-- Kendala yang sudah terbuka ikut diberitahukan.
UPDATE public.shipment_issues SET status = status WHERE status = 'OPEN';

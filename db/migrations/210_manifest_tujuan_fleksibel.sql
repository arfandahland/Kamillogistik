-- 210 (permintaan pemilik, 22 Des 2026): pembuatan manifest lebih fleksibel untuk Sulawesi dan Indonesia Timur.
-- Kebanyakan barang ke wilayah itu singgah di Makassar. Sebelumnya resi hanya bisa masuk manifest yang tujuannya persis sama dengan
-- tujuan resi. Sekarang resi boleh masuk manifest bila:
--   (a) tujuan sama (seperti dulu);
--   (b) LEWAT HUB: manifest menuju hub transit kota tujuan resi (mis. resi ke Palu masuk manifest ke Makassar; kota akhir tetap tercatat di final_dest_id);
--   (c) LANGSUNG: manifest menuju kota akhir resi yang tadinya lewat hub (mis. resi ke Palu via Makassar masuk manifest langsung ke Palu).
-- Rute asli resi disimpan di extra.rutaAsal dan DIKEMBALIKAN bila resi dikeluarkan dari manifest atau manifest dihapus.
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan di % : %', n, left(a, 70); END IF;
  EXECUTE replace(d, a, b);
END $$;

SELECT pg_temp._ganti('manifest_add',
$a$  IF coalesce(s.leg_from_id, s.origin_id) IS DISTINCT FROM m.origin_id OR s.dest_id IS DISTINCT FROM m.dest_id THEN
    RAISE EXCEPTION 'Resi ini ke kota %, bukan tujuan manifest ini.', (SELECT city FROM public.branches_partners WHERE id = s.dest_id); END IF;$a$,
$b$  IF coalesce(s.leg_from_id, s.origin_id) IS DISTINCT FROM m.origin_id THEN RAISE EXCEPTION 'Resi ini bukan berasal dari gudang manifest ini.'; END IF;
  IF s.dest_id IS DISTINCT FROM m.dest_id THEN
    IF s.final_dest_id IS NOT DISTINCT FROM m.dest_id THEN
      -- langsung ke kota akhir, tanpa singgah di hub
      UPDATE public.shipments SET extra = jsonb_set(coalesce(extra, '{}'::jsonb), '{rutaAsal}', jsonb_build_object('dest', dest_id, 'final', final_dest_id)), dest_id = m.dest_id, final_dest_id = NULL WHERE id = s.id;
    ELSIF EXISTS (SELECT 1 FROM public.branches_partners d WHERE d.id = s.dest_id AND d.transit_hub_id = m.dest_id) THEN
      -- lewat hub transit kota tujuan
      UPDATE public.shipments SET extra = jsonb_set(coalesce(extra, '{}'::jsonb), '{rutaAsal}', jsonb_build_object('dest', dest_id, 'final', final_dest_id)), final_dest_id = coalesce(final_dest_id, dest_id), dest_id = m.dest_id WHERE id = s.id;
    ELSE
      RAISE EXCEPTION 'Resi ini ke kota %, bukan tujuan manifest ini dan bukan lewat kota itu.', (SELECT city FROM public.branches_partners WHERE id = s.dest_id); END IF;
  END IF;$b$);

SELECT pg_temp._ganti('manifest_candidates', 's.dest_id = m.dest_id AND (m.mode',
  $b$(s.dest_id = m.dest_id OR s.final_dest_id = m.dest_id OR EXISTS (SELECT 1 FROM public.branches_partners dd WHERE dd.id = s.dest_id AND dd.transit_hub_id = m.dest_id)) AND (m.mode$b$);

SELECT pg_temp._ganti('manifest_remove',
$a$  UPDATE public.shipments SET manifest_id = NULL WHERE id = p_shipment AND manifest_id = p_id;$a$,
$b$  UPDATE public.shipments SET dest_id = (extra->'rutaAsal'->>'dest')::uuid, final_dest_id = nullif(extra->'rutaAsal'->>'final', '')::uuid, extra = extra - 'rutaAsal' WHERE id = p_shipment AND manifest_id = p_id AND extra ? 'rutaAsal';
  UPDATE public.shipments SET manifest_id = NULL WHERE id = p_shipment AND manifest_id = p_id;$b$);

SELECT pg_temp._ganti('manifest_cancel',
$a$  UPDATE public.shipments SET manifest_id = NULL WHERE manifest_id = p_id;$a$,
$b$  UPDATE public.shipments SET dest_id = (extra->'rutaAsal'->>'dest')::uuid, final_dest_id = nullif(extra->'rutaAsal'->>'final', '')::uuid, extra = extra - 'rutaAsal' WHERE manifest_id = p_id AND extra ? 'rutaAsal';
  UPDATE public.shipments SET manifest_id = NULL WHERE manifest_id = p_id;$b$);

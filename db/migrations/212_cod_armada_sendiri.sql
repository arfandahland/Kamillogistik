-- 212 (arahan pemilik, 22 Des 2026): COD tidak lagi terkunci ke Sulawesi Selatan. COD boleh ke tujuan mana pun
-- selama barang diantar armada Kamil sendiri. Tujuan yang diantar vendor (divisi mitra vendor / trucking pihak lain) tetap tanpa COD.
-- Tanda "armada sendiri" ada di cabang atau mitra tujuan. Bawaan: semua HUB (JKT, MKS, SUB) true, mitra false. Pemilik bisa mengubah.
ALTER TABLE public.branches_partners ADD COLUMN IF NOT EXISTS armada_sendiri boolean NOT NULL DEFAULT false;
UPDATE public.branches_partners SET armada_sendiri = true WHERE type = 'HUB';

-- COD boleh bila provinsi tujuan Sulawesi Selatan (aturan lama, tetap berlaku) ATAU cabang tujuan akhir berarmada Kamil.
CREATE OR REPLACE FUNCTION public._cod_boleh(p_dest uuid, p_provinsi text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT lower(btrim(coalesce(p_provinsi, ''))) = 'sulawesi selatan'
      OR coalesce((SELECT b.armada_sendiri FROM public.branches_partners b WHERE b.id = p_dest), false);
$$;
REVOKE ALL ON FUNCTION public._cod_boleh(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public._cod_boleh(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan di % : %', n, left(a, 70); END IF;
  EXECUTE replace(d, a, b);
END $$;

SELECT pg_temp._ganti('create_shipment_full',
  $a$lower(btrim(coalesce(p_area->>'province', ''))) <> 'sulawesi selatan' THEN
      RAISE EXCEPTION 'COD hanya untuk tujuan Sulawesi Selatan. Pilih Transfer untuk tujuan lain.'; END IF;$a$,
  $b$NOT public._cod_boleh(p_dest_id, p_area->>'province') THEN
      RAISE EXCEPTION 'COD hanya untuk tujuan yang diantar armada Kamil Logistik. Tujuan ini diantar vendor, pilih Transfer atau Tunai.'; END IF;$b$);
SELECT pg_temp._ganti('resi_set_bayar',
  $a$lower(btrim(coalesce(s.dest_province, ''))) <> 'sulawesi selatan' THEN
    RAISE EXCEPTION 'COD hanya untuk tujuan Sulawesi Selatan.'; END IF;$a$,
  $b$NOT public._cod_boleh(coalesce(s.final_dest_id, s.dest_id), s.dest_province) THEN
    RAISE EXCEPTION 'COD hanya untuk tujuan yang diantar armada Kamil Logistik.'; END IF;$b$);
SELECT pg_temp._ganti('shipment_revise',
  $a$lower(btrim(coalesce(area->>'province', ''))) <> 'sulawesi selatan' THEN
        RAISE EXCEPTION 'COD hanya untuk tujuan Sulawesi Selatan. Ubah cara bayar resi ini dulu bila tujuan harus dipindah.'; END IF;$a$,
  $b$(NOT public._cod_boleh(coalesce(s.final_dest_id, s.dest_id), area->>'province')
          OR (lower(btrim(coalesce(area->>'province', ''))) <> lower(btrim(coalesce(s.dest_province, ''))) AND lower(btrim(coalesce(area->>'province', ''))) <> 'sulawesi selatan')) THEN
        RAISE EXCEPTION 'COD hanya untuk tujuan yang diantar armada Kamil Logistik. Ubah cara bayar resi ini dulu bila tujuan harus dipindah.'; END IF;$b$);

-- Pemilik menandai cabang atau mitra yang diantar armada Kamil sendiri.
CREATE OR REPLACE FUNCTION public.owner_set_armada_sendiri(p_branch uuid, p_ya boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE kode text;
BEGIN
  PERFORM public.require_role(ARRAY['OWNER','SUPER_ADMIN']);
  UPDATE public.branches_partners SET armada_sendiri = coalesce(p_ya, false), updated_at = now() WHERE id = p_branch RETURNING code INTO kode;
  IF kode IS NULL THEN RAISE EXCEPTION 'Cabang tidak ditemukan.'; END IF;
  PERFORM public.log_audit('owner_set_armada_sendiri', 'branches_partners', p_branch, NULL, jsonb_build_object('kode', kode, 'armadaSendiri', coalesce(p_ya, false)));
  RETURN jsonb_build_object('ok', true);
END $$;
REVOKE ALL ON FUNCTION public.owner_set_armada_sendiri(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_set_armada_sendiri(uuid, boolean) TO authenticated;

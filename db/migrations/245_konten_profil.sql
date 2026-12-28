-- 245: Konten (arahan pemilik, 28 Des 2026): akses sebagian Branding (teks, foto, media sosial, tautan) dan absen tidak wajib.
CREATE OR REPLACE FUNCTION public.konten_profil_list() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','KONTEN']);
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', l.id, 'slug', l.slug, 'nama', l.nama, 'jabatan', l.jabatan, 'ringkasan', l.ringkasan, 'bio', l.bio,
    'adaFoto', l.foto IS NOT NULL, 'adaLogo', l.logo IS NOT NULL, 'sosial', l.sosial, 'tautan', l.tautan, 'config', l.config, 'aktif', l.aktif) ORDER BY l.created_at) FROM public.landing_profil l), '[]'::jsonb);
END $$;

-- Nama, alamat halaman, logo, tema, kontak, cabang, dan publish tetap hanya Super Admin.
CREATE OR REPLACE FUNCTION public.konten_profil_simpan(p_id uuid, p_ringkasan text, p_bio text, p_sosial jsonb, p_tautan jsonb, p_foto text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE k text; v text; t jsonb; n int := 0; sos jsonb := '{}'::jsonb; taut jsonb := '[]'::jsonb; sl text;
BEGIN
  PERFORM public.require_role(ARRAY['SUPER_ADMIN','KONTEN']);
  IF p_foto IS NOT NULL AND (p_foto NOT LIKE 'data:image/jpeg;base64,%' OR length(p_foto) > 500000) THEN RAISE EXCEPTION 'Foto tidak valid atau terlalu besar. Pilih ulang fotonya.'; END IF;
  FOR k, v IN SELECT * FROM jsonb_each_text(coalesce(p_sosial, '{}'::jsonb)) LOOP
    IF k NOT IN ('instagram','tiktok','facebook','youtube') OR btrim(v) = '' THEN CONTINUE; END IF;
    IF NOT public._landing_url_ok(btrim(v)) THEN RAISE EXCEPTION 'Tautan % harus diawali https://.', k; END IF;
    sos := sos || jsonb_build_object(k, btrim(v));
  END LOOP;
  FOR t IN SELECT * FROM jsonb_array_elements(CASE WHEN jsonb_typeof(p_tautan) = 'array' THEN p_tautan ELSE '[]'::jsonb END) LOOP
    IF btrim(coalesce(t->>'url', '')) = '' THEN CONTINUE; END IF;
    n := n + 1; IF n > 8 THEN RAISE EXCEPTION 'Paling banyak 8 tautan tambahan.'; END IF;
    IF NOT public._landing_url_ok(btrim(t->>'url')) THEN RAISE EXCEPTION 'Tautan "%" harus diawali https://.', left(coalesce(t->>'label', ''), 30); END IF;
    taut := taut || jsonb_build_object('label', left(btrim(coalesce(nullif(t->>'label', ''), 'Tautan')), 40), 'url', btrim(t->>'url'));
  END LOOP;
  UPDATE public.landing_profil SET ringkasan = nullif(left(btrim(coalesce(p_ringkasan, '')), 240), ''), bio = nullif(left(btrim(coalesce(p_bio, '')), 3000), ''),
    sosial = sos, tautan = taut, foto = coalesce(p_foto, foto), updated_at = now() WHERE id = p_id RETURNING slug INTO sl;
  IF sl IS NULL THEN RAISE EXCEPTION 'Profil tidak ditemukan.'; END IF;
  PERFORM public.log_audit('konten_profil_simpan', 'landing_profil', p_id, NULL, jsonb_build_object('slug', sl));
  RETURN jsonb_build_object('slug', sl);
END $$;
REVOKE ALL ON FUNCTION public.konten_profil_list(), public.konten_profil_simpan(uuid, text, text, jsonb, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.konten_profil_list(), public.konten_profil_simpan(uuid, text, text, jsonb, jsonb, text) TO authenticated;

-- Konten tidak wajib absen. Data absen lama tetap ada; hanya status karyawannya yang dinonaktifkan.
CREATE OR REPLACE FUNCTION public._hr_sync_akun() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b uuid; nm text;
BEGIN
  IF NEW.role IN ('SUPER_ADMIN','OWNER') THEN RETURN NEW; END IF;
  IF NEW.role = 'KONTEN' THEN
    UPDATE public.hr_employees SET status = 'INACTIVE', position = 'KONTEN', updated_at = now() WHERE user_id = NEW.user_id;
    RETURN NEW;
  END IF;
  b := coalesce(NEW.branch_id, public._hr_cabang_pusat());
  IF b IS NULL THEN RETURN NEW; END IF;
  SELECT full_name INTO nm FROM public.users WHERE id = NEW.user_id;
  INSERT INTO public.hr_employees(code, full_name, branch_id, position, user_id, joined_on, absen_lapangan)
  VALUES (public._hr_kode_baru(b), coalesce(nm, 'Petugas'), b, NEW.role, NEW.user_id, current_date, NEW.role IN ('DRIVER','CONTAINER_DRIVER','DEPO','MV','MV_MASTER'))
  ON CONFLICT (user_id) DO UPDATE SET branch_id = EXCLUDED.branch_id, position = EXCLUDED.position, updated_at = now(),
    status = CASE WHEN public.hr_employees.position = 'KONTEN' THEN 'ACTIVE' ELSE public.hr_employees.status END;
  RETURN NEW;
END $$;
UPDATE public.hr_employees h SET status = 'INACTIVE', updated_at = now() FROM public.employee_profiles e WHERE e.user_id = h.user_id AND e.role = 'KONTEN' AND h.status = 'ACTIVE';

-- 152: ejaan nama mitra/tujuan dirapikan (slug rute tetap, supaya tautan lama tidak putus).
UPDATE public.branches_partners b SET name = v.baru_nama, city = v.baru_kota
FROM (VALUES
  ('Mitra Kamil Monokwari', 'Mitra Kamil Manokwari', 'Manokwari'),
  ('Mitra Kamil Bolaemo', 'Mitra Kamil Boalemo', 'Boalemo'),
  ('Mitra Kamil Pare-Pare', 'Mitra Kamil Parepare', 'Parepare'),
  ('Mitra Kamil Toli Toli', 'Mitra Kamil Tolitoli', 'Tolitoli'),
  ('Mitra Kamil Bau Bau', 'Mitra Kamil Baubau', 'Baubau'),
  ('Mitra Kamil Mangondow Utara', 'Mitra Kamil Bolaang Mongondow Utara', 'Bolaang Mongondow Utara'),
  ('Mitra Kamil Mangondow Timur', 'Mitra Kamil Bolaang Mongondow Timur', 'Bolaang Mongondow Timur'),
  ('Mitra Kamil Mangondow Selatan', 'Mitra Kamil Bolaang Mongondow Selatan', 'Bolaang Mongondow Selatan')
) AS v(lama, baru_nama, baru_kota)
WHERE b.name = v.lama;

-- 207: Perbaikan hasil audit 22 Des 2026.
--  1) Tanggal pengeluaran dan tanggal beli inventaris memakai WITA (bukan UTC server).
--  2) Daftar pengeluaran/inventaris: Admin Keuangan Cabang tanpa cabang ditolak (bukan melihat semua cabang).
--  3) "Lunas" di detail manifest: abaikan pembayaran yang dibatalkan, dan hitung konfirmasi Bayar Tujuan.
--  4) Perbaiki berat/ukuran koli: koli yang tidak diubah dilewati sebelum validasi (koli lain yang belum ditimbang tidak menggagalkan).
CREATE OR REPLACE FUNCTION pg_temp._ganti(n text, a text, b text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace;
  IF position(a IN d) = 0 THEN RAISE EXCEPTION 'pola tidak ditemukan di % : %', n, left(a, 60); END IF;
  EXECUTE replace(d, a, b);
END $$;

SELECT pg_temp._ganti('pengeluaran_add', 'current_date', $$(now() AT TIME ZONE 'Asia/Makassar')::date$$);
SELECT pg_temp._ganti('inventaris_add', 'current_date', $$(now() AT TIME ZONE 'Asia/Makassar')::date$$);

SELECT pg_temp._ganti('pengeluaran_list', $$b := CASE WHEN r = 'FINANCE_CABANG' THEN public.my_branch() ELSE p_cabang END;$$,
  $$b := CASE WHEN r = 'FINANCE_CABANG' THEN public.my_branch() ELSE p_cabang END;
  IF r = 'FINANCE_CABANG' AND b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke cabang.'; END IF;$$);
SELECT pg_temp._ganti('inventaris_list', $$b := CASE WHEN r = 'FINANCE_CABANG' THEN public.my_branch() ELSE NULL END;$$,
  $$b := CASE WHEN r = 'FINANCE_CABANG' THEN public.my_branch() ELSE NULL END;
  IF r = 'FINANCE_CABANG' AND b IS NULL THEN RAISE EXCEPTION 'Akun Anda belum terhubung ke cabang.'; END IF;$$);

SELECT pg_temp._ganti('manifest_get', $$WHERE v.shipment_id = s.id AND v.status = 'PAID')$$,
  $$WHERE v.shipment_id = s.id AND v.status = 'PAID') OR EXISTS (SELECT 1 FROM public.shipment_pay_gate g WHERE g.shipment_id = s.id)$$);
SELECT pg_temp._ganti('manifest_get', $$WHERE sp.shipment_id = s.id) >=$$, $$WHERE sp.shipment_id = s.id AND p.voided_at IS NULL) >=$$);

SELECT pg_temp._ganti('kasir_ubah_timbang_koli', $$    IF m3 THEN kg := 0; ELSIF$$,
  $$    IF it.weight_kg IS NOT DISTINCT FROM kg AND it.l_cm IS NOT DISTINCT FROM l AND it.w_cm IS NOT DISTINCT FROM w AND it.h_cm IS NOT DISTINCT FROM h THEN CONTINUE; END IF;
    IF m3 THEN kg := 0; ELSIF$$);

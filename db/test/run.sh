#!/usr/bin/env bash
# Menjalankan semua migrasi + skenario petugas + kesamaan tarif TS<->SQL pada Postgres lokal.
# Pemakaian: bash db/test/run.sh   (butuh Postgres jalan; sebagai root memakai user postgres)
set -euo pipefail
cd "$(dirname "$0")/.."
DB=${TEST_DB:-kamil_test}
# Zona waktu sesi = WITA, sama dengan zona absensi aplikasi. Tanpa ini current_date di tes mengikuti UTC dan tes absensi gagal pukul 00:00-08:00 WITA.
export PGTZ=${TEST_TZ:-Asia/Makassar}
psql_run() { if [ "$(id -u)" = 0 ]; then su postgres -c "PGTZ=$PGTZ psql -v ON_ERROR_STOP=1 -q -X $*"; else psql -v ON_ERROR_STOP=1 -q -X "$@"; fi; }
psql_run "-c 'DROP DATABASE IF EXISTS $DB' -c 'CREATE DATABASE $DB'"
for f in test/00_stub_auth.sql migrations/001_init.sql migrations/002_security.sql migrations/003_public_api.sql migrations/004_seed_network.sql migrations/005_staff_app.sql migrations/006_owner_dashboard.sql migrations/007_admin_finance.sql migrations/008_pod.sql migrations/009_speed.sql migrations/010_security.sql migrations/011_kode_resi.sql migrations/012_manifest.sql migrations/013_korporat.sql migrations/014_tindak_lanjut.sql migrations/015_pemeriksaan_fisik.sql migrations/016_riwayat_harga_komisi.sql migrations/017_pantauan_pemilik.sql migrations/018_pelanggan.sql migrations/019_lamaran.sql migrations/020_konten_peran_keamanan.sql migrations/021_lamaran_batas.sql migrations/022_calon_mitra.sql migrations/023_dashboard_hrd.sql migrations/024_jemput_klaim_laporan.sql migrations/025_dashboard_manajer_gudang.sql migrations/026_dashboard_per_peran.sql migrations/027_indeks_performa.sql migrations/028_kendala_eta_transit.sql migrations/029_hrd_kepegawaian.sql migrations/030_peran_finance_cs.sql migrations/031_biaya_manifest.sql migrations/032_foto_kendala.sql migrations/033_prebooking_antar.sql migrations/034_voyage_surat_jalan.sql migrations/035_resi_satu_pintu.sql migrations/036_prefiks_kml.sql migrations/037_harga_manual_invoice_kasir.sql migrations/038_revisi_resi.sql migrations/039_wilayah_kendaraan.sql migrations/040_manifest_export.sql migrations/041_resi_tanpa_master_rute.sql migrations/042_penutupan_resi.sql migrations/043_resi_berantai_bongkar.sql migrations/044_jemput_resi_setelah_tiba.sql migrations/045_owner_superadmin_koreksi.sql migrations/046_penjagaan_lokasi_resi.sql migrations/047_data_awal_resi_timbang_cepat.sql migrations/048_profil_saya.sql migrations/049_arah_barang.sql migrations/050_mv_peran_vendor.sql migrations/051_mv_alokasi_hpp.sql migrations/052_mv_sj_balik.sql migrations/053_mv_dokumen_manifest_udara.sql migrations/054_mv_penjualan.sql migrations/055_mv_ikut_resi.sql migrations/056_data_awal_lengkap.sql migrations/057_tagihan_bukan_kepala_gudang.sql migrations/058_vendor_link.sql migrations/059_berat_minimal_50.sql migrations/060_manifest_kasir.sql migrations/061_absensi_qr.sql migrations/062_bongkar_langsung.sql migrations/063_aturan_resi_kasir.sql migrations/064_timbang_massal_kubikasi.sql migrations/065_tagihan_vendor.sql migrations/066_skema_penagihan.sql migrations/067_absensi_finance_cuti_portal.sql migrations/068_crud_lengkap.sql migrations/069_jemput_oleh_staf.sql migrations/070_manifest_koreksi.sql migrations/071_basis_tagih_per_akun.sql migrations/072_rute_hub_makassar.sql migrations/073_peran_admin_depo.sql migrations/074_manifest_detail_moda.sql migrations/075_tracking_granular_vendor_lock.sql migrations/076_laba_rugi_resi.sql migrations/077_daftar_mitra_hub_transit.sql migrations/078_depo_koreksi_resi.sql migrations/079_rbac_keputusan_final.sql migrations/080_hpp_multi_leg.sql migrations/081_kg_kubikasi_saling_kunci.sql migrations/082_syarat_udara.sql migrations/083_tiba_lewat_link_vendor.sql migrations/084_manifest_basis_resi.sql migrations/085_serah_kurir_massal.sql migrations/086_cod_aman_dan_keamanan.sql migrations/087_beranda_admin_depo.sql migrations/088_mv_wilayah_hpp_penjualan.sql migrations/089_mv_otonom_master_baca_saja.sql migrations/090_moda_tersedia_per_rute.sql migrations/091_hapus_resi.sql migrations/092_indeks_kunci_asing.sql migrations/093_daftar_harga_publik.sql migrations/094_daftar_harga_per_sheet.sql migrations/095_hapus_resi_super_admin.sql migrations/096_status_absen_zona_cabang.sql migrations/097_peringatan_terlambat.sql migrations/098_kategori_kiriman.sql migrations/099_tagihan_daftar_kontak.sql migrations/100_finance_klaim_temuan_peran.sql migrations/101_dispatcher_penugasan_jemput.sql migrations/102_admin_depo_validasi_fisik.sql migrations/103_cabang_invoice_pusat_gerbang_bayar.sql migrations/104_pks_net30_tagih.sql migrations/105_kasir_tutup_kas_serah_dokumen.sql migrations/106_kendaraan_alat_berat_tanpa_timbang.sql migrations/107_resi_terusan_tertaut.sql migrations/108_absensi_per_cabang_selfie_lapangan.sql migrations/109_tempo_bebas_tanggal_resi_manual.sql migrations/110_kepala_cabang_cod_ketat.sql migrations/111_jadwal_kapal_pod.sql migrations/112_tugas_driver_otomatis.sql migrations/113_cabut_hak_publik_fungsi.sql migrations/114_marketing.sql migrations/115_depo_jenis.sql migrations/116_gudang_penempatan.sql migrations/117_gudang_penempatan_qc_bypass.sql migrations/118_depo_intake_wajib_foto_kontainer.sql migrations/119_kasir_timbang_eta_tertinggal_prioritas.sql migrations/120_penempatan_otomatis_satu_gudang.sql migrations/121_peringatan_tempo_habis.sql migrations/122_nonaktifkan_staf_gudang.sql migrations/123_kepala_operasi_pic_kasir_lihat_timbang.sql migrations/124_marketing_prospek_peringkat.sql migrations/125_marketing_komisi_aturan.sql migrations/126_manifest_otomatis.sql migrations/127_kepala_ops_ambil_alih_dispatcher.sql migrations/128_tutup_pesan_jemput_online.sql migrations/129_cari_resi_tanpa_strip.sql migrations/130_resi_pendek.sql migrations/131_hub_stok_belum_siap.sql migrations/132_kacab_kinerja_tim.sql migrations/133_gabung_sopir_kontainer_ke_driver.sql migrations/134_ops_tugaskan_driver.sql migrations/135_gerbang_bayar_jadi_tanda.sql migrations/136_driver_riwayat.sql migrations/137_manifest_pengirim_isi.sql migrations/138_gudang_asal_satu_alur.sql migrations/139_stok_gudang_tugas_menu.sql migrations/140_qc_otomatis_bermasalah.sql migrations/141_menu_tertunda_tanpa_dispatcher.sql migrations/142_kepala_ops_berangkatkan_manifest.sql migrations/143_qc_syarat_manifest_dan_kembali_stok.sql migrations/144_kepala_ops_lihat_resi.sql migrations/145_ikat_manifest_segel_opsional.sql migrations/146_pic_otomatis_berlayar_bongkar.sql migrations/147_finance_cabang_beranda_daftar_resi.sql migrations/148_hapus_peran_dispatcher.sql migrations/149_pic_sortir_per_resi.sql migrations/150_siap_muat_satu_definisi.sql migrations/151_berat_min_zona_kasir_manifest_curah.sql migrations/152_perbaiki_nama_mitra.sql migrations/153_jenis_kapal_dari_resi.sql migrations/154_pantau_mitra_hpp_hanya_mv.sql migrations/155_biaya_manifest_mv_dan_finance.sql migrations/156_foto_serah_unggah_sj_selesai_driver_tanpa_mitra.sql migrations/157_temuan_simulasi_qc_handover_login.sql migrations/158_berat_tagih_dari_gudang_asal.sql migrations/159_pengangkut_ikut_jadwal_kapal.sql migrations/160_laporan_shift_gudang.sql migrations/161_curah_tonase_nama_kapal.sql migrations/162_stok_barang_masuk.sql migrations/163_driver_lihat_manifest_ditugaskan.sql migrations/164_skema_muatan_resi.sql migrations/165_depo_kode_pt_berbahaya.sql migrations/166_tagihan_tipe_pelanggan_resi.sql migrations/167_gelombang_dan_koli_besar.sql migrations/168_catatan_driver.sql migrations/169_sumber_pelanggan_owner.sql migrations/170_ubah_cara_bayar_resi.sql migrations/171_catatan_driver_penerima_ttd.sql migrations/172_barcode_koli_lebih_dari_99.sql migrations/173_pic_pindai_surat_jalan.sql migrations/174_barang_asing_pic.sql migrations/175_pengeluaran_cabang.sql migrations/176_kunci_kontainer_pic.sql migrations/177_pic_kontainer_penuh_ke_curah.sql migrations/178_ppn_opsional_pengirim_opsional.sql migrations/179_pesanan_sales_ke_kasir.sql migrations/180_tagihan_kasir_dari_timbang.sql migrations/181_bongkar_jumlah_per_resi.sql migrations/182_stok_masuk_siap_ambil_transit.sql migrations/183_ambil_sendiri_di_gudang.sql migrations/184_foto_lembar_serah_terima.sql migrations/185_kunci_search_path_siap_muat.sql migrations/186_pemakaian_halaman.sql migrations/187_pesanan_banyak_resi.sql migrations/188_foto_lembar_batas_cabang.sql migrations/189_perbaikan_temuan_audit_alur.sql migrations/190_berat_terbesar_foto_barang_mv_selesai.sql migrations/191_berat_tagih_per_barang.sql migrations/192_kasir_ubah_berat_sesuai_surat_jalan.sql migrations/193_timbang_kelompok_resi.sql migrations/194_perbaikan_temuan_alur_depo.sql migrations/195_gudang_terima_bukti_pic_kapasitas.sql migrations/196_tertunda_asal_gudang_scan.sql migrations/197_menu_kapal.sql migrations/198_driver_tujuan.sql migrations/199_koli_ditemukan_per_koli.sql migrations/200_kasir_ubah_jumlah_koli.sql migrations/201_kasir_ubah_timbang_koli.sql migrations/202_gagal_bayar_manifest_tipe_lunas.sql migrations/203_rekap_sj_bast_finance.sql migrations/204_pengeluaran_detail.sql migrations/205_inventaris_kantor.sql migrations/206_rekap_pajak.sql migrations/207_perbaikan_audit.sql migrations/208_kasir_gerai_keuangan.sql migrations/209_kasir_gerai_barang_tiba.sql migrations/210_manifest_tujuan_fleksibel.sql migrations/211_mv_foto_lembar_bast.sql migrations/212_cod_armada_sendiri.sql migrations/213_ops_tugaskan_manifest_terbuka.sql migrations/214_timbang_banyak_resi.sql migrations/215_landing_profil.sql migrations/216_penyesuaian_arahan_pemilik.sql migrations/217_branding_profil_web.sql migrations/218_gerai_timbang_sendiri.sql migrations/219_perbaiki_tagihan_ubah_timbang.sql migrations/220_piutang_wa_gps_cabang.sql migrations/221_tagihan_per_unit.sql migrations/222_tagihan_unit_ongkos.sql migrations/223_landing_url_ok_search_path.sql migrations/224_sortir_hub.sql migrations/225_sortir_kepala_gudang.sql migrations/226_wajib_foto_barang_rusak.sql migrations/227_hitung_koli_resi.sql migrations/228_tutup_cod_kunci_belum_lunas.sql migrations/229_tugas_jemput_oleh_ops.sql migrations/230_pic_depo_alihan_verifikasi.sql migrations/231_tarif_kendaraan.sql migrations/232_foto_pelanggan.sql migrations/233_lokasi_saat_bertugas.sql migrations/234_kepala_ops_posisi_driver.sql migrations/235_wajib_ganti_sandi.sql migrations/236_foto_profil.sql migrations/237_persetujuan_pengeluaran.sql migrations/238_surat_jalan_driver.sql migrations/239_selisih_kas.sql migrations/240_data_armada.sql migrations/241_finance_tempo_pajak.sql migrations/242_rapor_cabang.sql migrations/243_laporan_kepala_cabang.sql migrations/244_marketing_prospek_lengkap.sql migrations/245_konten_profil.sql migrations/246_berita.sql migrations/247_berita_seo.sql migrations/248_keamanan_lacak_publik.sql migrations/249_kabar_kendala_kacab.sql migrations/250_driver_hanya_resi_jemput.sql migrations/251_armada_sendiri_tombol.sql migrations/252_notifikasi_aplikasi.sql migrations/253_faktur_coretax.sql migrations/254_omzet_ikut_tagihan_kasir.sql migrations/255_pecah_koli.sql migrations/256_ringkasan_ikut_tagihan_kasir.sql migrations/257_koreksi_koli_setelah_berangkat.sql migrations/258_kontrak_sewa.sql migrations/259_kota_tanpa_gerai.sql migrations/260_lacak_vendor.sql migrations/261_tutup_manifest_transit_otomatis.sql migrations/262_pindai_pintar.sql migrations/263_manifest_belum_berangkat.sql migrations/264_kepala_ops_cari_resi.sql; do
  psql_run "-d $DB" < "$f"
done
psql_run "-d $DB" < test/staff_flow.sql
psql_run "-d $DB" < test/owner_dashboard.sql
psql_run "-d $DB" < test/admin_finance.sql
psql_run "-d $DB" < test/pod.sql
psql_run "-d $DB" < test/security.sql
psql_run "-d $DB" < test/kode_resi.sql
psql_run "-d $DB" < test/manifest.sql
psql_run "-d $DB" < test/alur_ops_pic_driver.sql
psql_run "-d $DB" < test/korporat.sql
psql_run "-d $DB" < test/tindak_lanjut.sql
psql_run "-d $DB" < test/pemeriksaan.sql
psql_run "-d $DB" < test/riwayat_komisi.sql
psql_run "-d $DB" < test/pantauan.sql
psql_run "-d $DB" < test/pelanggan.sql
psql_run "-d $DB" < test/lamaran.sql
psql_run "-d $DB" < test/konten.sql
psql_run "-d $DB" < test/mitra.sql
psql_run "-d $DB" < test/hrd.sql
psql_run "-d $DB" < test/pesanan_sales.sql
node -e '
const c=require("./test/tariff-cases.json");
let o="DO $$ DECLARE j jsonb; BEGIN\n";
for(const x of c){
  const q=(s)=>s.replace(/\x27/g,"\x27\x27");
  o+=`j := public.calc_tariff((SELECT id FROM routes_services WHERE slug=\x27${x.slug}\x27), \x27${q(JSON.stringify(x.pieces))}\x27::jsonb, \x27${q(JSON.stringify(x.surcharges||[]))}\x27::jsonb);\n`;
  o+=`ASSERT (j->>\x27total\x27)::bigint = ${x.total}, \x27${q(x.name)}: total \x27 || (j->>\x27total\x27);\n`;
  o+=`ASSERT (j->>\x27chargeable\x27)::numeric = ${x.chargeable}, \x27${q(x.name)}: chargeable \x27 || (j->>\x27chargeable\x27);\n`;
}
o+="END $$;\n\\echo \x27KESAMAAN TARIF SQL LOLOS (\x27"+c.length+"\x27 kasus)\x27\n";
console.log(o);' > /tmp/kamil_parity.sql
psql_run "-d $DB" < /tmp/kamil_parity.sql
node -e '
const c=require("./test/resi-cases.json");
let o="DO $$ BEGIN\n";
for(const x of c) o+=`ASSERT public.resi_check(\x27${x.body}\x27) = \x27${x.check}\x27, \x27huruf pemeriksa ${x.body}\x27;\n`;
o+="END $$;\n\\echo \x27KESAMAAN HURUF PEMERIKSA SQL LOLOS (\x27"+c.length+"\x27 kasus)\x27\n";
console.log(o);' > /tmp/kamil_resi_parity.sql
psql_run "-d $DB" < /tmp/kamil_resi_parity.sql
psql_run "-d $DB" < test/jemput_klaim.sql
psql_run "-d $DB" < test/hub.sql
psql_run "-d $DB" < test/gudang_penempatan.sql
psql_run "-d $DB" < test/kasir_timbang_eta_tertinggal.sql
psql_run "-d $DB" < test/penempatan_otomatis.sql
psql_run "-d $DB" < test/peringatan_tempo.sql
psql_run "-d $DB" < test/per_peran.sql
psql_run "-d $DB" < test/kendala_transit.sql
psql_run "-d $DB" < test/hr_kepegawaian.sql
psql_run "-d $DB" < test/peran_baru.sql
psql_run "-d $DB" < test/revisi_resi.sql
psql_run "-d $DB" < test/mv.sql
psql_run "-d $DB" < test/biaya_manifest.sql
psql_run "-d $DB" < test/absensi.sql
psql_run "-d $DB" < test/kepala_cabang.sql
psql_run "-d $DB" < test/bongkar_langsung.sql
psql_run "-d $DB" < test/aturan_resi.sql
psql_run "-d $DB" < test/timbang_massal.sql
psql_run "-d $DB" < test/absen_finance_cuti.sql
psql_run "-d $DB" < test/crud.sql
psql_run "-d $DB" < test/basis_tagih.sql
psql_run "-d $DB" < test/rute_hub.sql
psql_run "-d $DB" < test/depo.sql
psql_run "-d $DB" < test/moda_detail.sql
psql_run "-d $DB" < test/tracking_extra.sql
psql_run "-d $DB" < test/laba_rugi.sql
psql_run "-d $DB" < test/keputusan_final.sql
psql_run "-d $DB" < test/hpp_multi_leg.sql
psql_run "-d $DB" < test/kg_kubikasi_kunci.sql
psql_run "-d $DB" < test/tagihan_kasir.sql
psql_run "-d $DB" < test/syarat_udara.sql
psql_run "-d $DB" < test/tiba_vendor.sql
psql_run "-d $DB" < test/serah_massal.sql
psql_run "-d $DB" < test/cod_aman.sql
psql_run "-d $DB" < test/mv_wilayah_hpp.sql
psql_run "-d $DB" < test/moda_tersedia.sql
psql_run "-d $DB" < test/hapus_resi.sql
psql_run "-d $DB" < test/terlambat.sql
psql_run "-d $DB" < test/kategori.sql
psql_run "-d $DB" < test/daftar_harga.sql
psql_run "-d $DB" < test/dispatcher.sql
psql_run "-d $DB" < test/pic_sortir.sql
psql_run "-d $DB" < test/berat_minimum.sql
psql_run "-d $DB" < test/jenis_kapal.sql
psql_run "-d $DB" < test/pantau_mitra.sql
psql_run "-d $DB" < test/temuan_157.sql
psql_run "-d $DB" < test/laporan_shift.sql
psql_run "-d $DB" < test/marketing.sql
psql_run "-d $DB" < test/depo_jenis.sql
psql_run "-d $DB" < test/tertunda_gudang.sql
psql_run "-d $DB" < test/menu_kapal.sql
psql_run "-d $DB" < test/alur_lengkap.sql
psql_run "-d $DB" < test/koli_per_koli.sql
psql_run "-d $DB" < test/kasir_ubah_koli.sql
psql_run "-d $DB" < test/kasir_ubah_timbang.sql
psql_run "-d $DB" < test/gagal_bayar.sql
psql_run "-d $DB" < test/kasir_keuangan.sql
psql_run "-d $DB" < test/pengeluaran.sql
psql_run "-d $DB" < test/inventaris.sql
psql_run "-d $DB" < test/kasir_gerai.sql
psql_run "-d $DB" < test/manifest_fleksibel.sql
psql_run "-d $DB" < test/jalur_vendor_hub.sql
psql_run "-d $DB" < test/timbang_banyak_resi.sql
psql_run "-d $DB" < test/landing_profil.sql
psql_run "-d $DB" < test/penyesuaian_216.sql
psql_run "-d $DB" < test/gerai_timbang_sendiri.sql
psql_run "-d $DB" < test/fitur_220.sql
psql_run "-d $DB" < test/tagihan_unit.sql
psql_run "-d $DB" < test/sortir_hub.sql
psql_run "-d $DB" < test/resi_terusan.sql
psql_run "-d $DB" < test/jadwal_pod.sql
psql_run "-d $DB" < test/tugas_driver.sql
psql_run "-d $DB" < test/keamanan_fungsi.sql
psql_run "-d $DB" < test/nonaktifkan_staf_gudang.sql
psql_run "-d $DB" < test/manifest_otomatis.sql
psql_run "-d $DB" < test/perbaikan_audit.sql
psql_run "-d $DB" < test/berat_foto_mv.sql
psql_run "-d $DB" < test/kunci_lunas.sql
psql_run "-d $DB" < test/tarif_kendaraan.sql
psql_run "-d $DB" < test/foto_pelanggan.sql
psql_run "-d $DB" < test/lokasi_bertugas.sql
psql_run "-d $DB" < test/wajib_ganti_sandi.sql
psql_run "-d $DB" < test/foto_profil.sql
psql_run "-d $DB" < test/sj_driver.sql
psql_run "-d $DB" < test/selisih_kas.sql
psql_run "-d $DB" < test/armada.sql
psql_run "-d $DB" < test/finance_tempo.sql
psql_run "-d $DB" < test/rapor_cabang.sql
psql_run "-d $DB" < test/laporan_cabang.sql
psql_run "-d $DB" < test/marketing_prospek.sql
psql_run "-d $DB" < test/konten_profil.sql
psql_run "-d $DB" < test/berita.sql
psql_run "-d $DB" < test/keamanan_lacak.sql
psql_run "-d $DB" < test/kabar_kendala.sql
psql_run "-d $DB" < test/driver_resi_jemput.sql
psql_run "-d $DB" < test/notifikasi.sql
psql_run "-d $DB" < test/omzet_tagihan_kasir.sql
psql_run "-d $DB" < test/pecah_koli.sql
psql_run "-d $DB" < test/ringkasan_kasir.sql
psql_run "-d $DB" < test/koreksi_koli.sql
psql_run "-d $DB" < test/kota_tanpa_gerai.sql
psql_run "-d $DB" < test/tutup_manifest_transit.sql
psql_run "-d $DB" < test/pindai_pintar.sql
psql_run "-d $DB" < test/manifest_belum_berangkat.sql
psql_run "-d $DB" < test/kepala_ops_cari.sql

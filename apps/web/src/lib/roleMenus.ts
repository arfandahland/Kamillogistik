/**
 * Menu bawah baku per peran (satu fungsi per tombol, maksimal 7). "Pindai" selalu di tengah.
 * Sumber kebenaran tampilan sebenarnya tetap StaffShell; daftar ini dipakai AppShell sebagai pedoman dan uji.
 * Peran yang belum tercantum memakai menu dari StaffShell.
 */
export const ROLE_MENUS: Record<string, string[]> = {
  MITRA_POS: ["Beranda", "Resi", "Pindai", "Kas", "Pusat"],
  HUB_MANAGER: ["Beranda", "Timbang", "Pindai", "Sortir", "Pusat"],
  DEPO_CURAH: ["Beranda", "Akan tiba", "Muatan", "Pindai", "Masuk", "Kapal"],
  DEPO_KONTAINER: ["Beranda", "Akan tiba", "Kontainer", "Pindai", "Masuk", "Kapal"],
  DRIVER: ["Beranda", "Tugas", "Pindai", "Akun"],
  FINANCE: ["Beranda", "Tagihan", "Keuangan", "Laporan", "Pusat"],
  CS_SALES: ["Beranda", "Cari", "Jemput", "Klaim", "Terlambat", "Pusat"],
  MARKETING: ["Penjualan", "Prospek", "Penawaran", "Akun"],
  KEPALA_OPS: ["Tugas", "Akun"],
  OWNER: ["Beranda", "Pantauan", "Keputusan", "Keuangan", "Pusat"],
  KEPALA_CABANG: ["Beranda", "Arus", "Kendala", "Marketing", "Pusat"],
};

import { PERUSAHAAN, alamatLengkap } from "@/lib/perusahaan";

/** Kop surat Kamil Logistik: logo, nama usaha, alamat kantor, kontak. Dipakai di semua dokumen cetak/unduh (kelas `dok-kop` dibaca pembuat Excel). */
export default function KopDok() {
  const k = PERUSAHAAN.kantor[0];
  const wa = PERUSAHAAN.wa[0];
  return (
    <header className="dok-kop">
      <img src="/logo-sm.png" width="84" height="66" alt="Kamil Logistik" className="dok-logo" />
      <div className="dok-kop-teks">
        <b className="dok-kop-nama">{PERUSAHAAN.namaHukum}</b>
        <span>{PERUSAHAAN.merek} · {PERUSAHAAN.tagline}</span>
        <span>{alamatLengkap(k)}</span>
        <span>WhatsApp {wa.tampil} · {PERUSAHAAN.email}</span>
        <span className="dok-kop-web">kamillogistik.com · Best Price, Best Service</span>
      </div>
    </header>
  );
}

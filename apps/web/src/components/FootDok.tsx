import { PERUSAHAAN } from "@/lib/perusahaan";

/** Penutup merek di semua dokumen cetak/unduh: nama usaha, situs, dan slogan. */
export default function FootDok() {
  return (
    <footer className="dok-foot">
      <b>{PERUSAHAAN.merek} Express</b> · kamillogistik.com · WhatsApp {PERUSAHAAN.wa[0].tampil}
      <br /><i>Best Price, Best Service</i>
    </footer>
  );
}

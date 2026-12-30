import PolesUI from "@/components/PolesUI";
import Gerak from "@/components/Gerak";
import AutoLabel from "@/components/AutoLabel";
import Sosmed from "@/components/Sosmed";
import Link from "next/link";
import TabBar from "@/components/TabBar";
import ChatBot from "@/components/ChatBot";
import SiteNav from "@/components/SiteNav";
import { ToastProvider } from "@/components/Toast";
import { PERUSAHAAN } from "@/lib/perusahaan";
import { BRAND } from "@/lib/brand";
import { getRoutePairs } from "@/lib/routes";
import { kelompokWilayah } from "@kamil/core";
import { RUTE_UNGGULAN } from "@/lib/ruteUnggulan";
import GoogleTag from "@/components/GoogleTag";

/** ID kontainer Google Tag Manager dari variabel GTM_ID (server). Kosong atau salah format = tidak ada skrip luar. */
const GTM_ID = /^GTM-[A-Z0-9]{4,12}$/.test(process.env.GTM_ID ?? "") ? process.env.GTM_ID! : "";

const TABS = [
  { href: "/", label: "Beranda", icon: "home" },
  { href: "/lacak", label: "Cek resi", icon: "search" },
  { href: "/ongkir", label: "Ongkir", icon: "calc" },
  { href: "/masuk", label: "Masuk", icon: "lock" },
];

/** Panduan yang paling sering dicari: tautan di footer semua halaman supaya mesin pencari menemukannya dari mana saja. */
const POPULER: [string, string][] = [
  ["cara-hitung-ongkir-cargo", "Cara hitung ongkir"], ["alternatif-jne-jnt-lion-parcel-untuk-barang-besar", "Alternatif kurir paket"], ["cara-memilih-ekspedisi-cargo-terpercaya", "Memilih ekspedisi terpercaya"],
  ["tips-hemat-ongkir-kirim-barang-antar-pulau", "Tips hemat ongkir"], ["alur-kirim-barang-dari-jemput-sampai-diterima", "Alur pengiriman"], ["kamus-istilah-ekspedisi-dan-logistik", "Kamus istilah"],
];

export default async function PublikLayout({ children }: { children: React.ReactNode }) {
  const wil = kelompokWilayah(await getRoutePairs());
  return (
    <ToastProvider>
      <SiteNav wilayah={wil.map((k) => ({ slug: k.wilayah.slug, nama: k.wilayah.nama, n: k.pairs.length }))} />
      {children}
      <PolesUI />
      <footer className="pub">
        <div className="wrap">
          <img src="/logo-sm.webp" width="220" height="175" alt="Kamil Logistik" />
          <p>{BRAND.tagline}</p>
          <nav aria-label="Tautan cepat"><Link href="/ongkir">Hitung ongkir</Link><Link href="/lacak">Cek resi</Link><Link href="/berita">Berita</Link><Link href="/ekspedisi">Rute dan tarif</Link><Link href="/panduan">Panduan</Link><Link href="/layanan">Layanan</Link><Link href="/tentang">Tentang</Link><Link href="/klaim">Klaim</Link><Link href="/kontak">Kontak</Link><Link href="/mitra">Jadi mitra</Link><Link href="/karir">Karir</Link><Link href="/jadwal">Jadwal</Link><Link href="/peta-situs">Peta situs</Link><Link href="/syarat">Syarat</Link><Link href="/kebijakan-privasi">Privasi</Link><Link href="/masuk">Masuk petugas</Link></nav>
          {wil.length > 0 && <nav aria-label="Tujuan pengiriman" className="footwil"><b>Ekspedisi ke:</b> {wil.map((k) => <Link key={k.wilayah.slug} href={`/ekspedisi-ke-${k.wilayah.slug}`}>{k.wilayah.nama}</Link>)}{["Sumatera", "Jawa", "Kalimantan", "Bali dan Nusa Tenggara"].map((n) => <Link key={n} href="/ongkir">{n}</Link>)}</nav>}
          <nav aria-label="Rute prioritas" className="footwil"><b>Rute prioritas:</b> {RUTE_UNGGULAN.map((r) => <Link key={r.slug} href={`/${r.slug}`}>{r.asal} – {r.tujuan}</Link>)}</nav>
          <nav aria-label="Panduan populer" className="footwil"><b>Panduan populer:</b> {POPULER.map(([slug, t]) => <Link key={slug} href={`/panduan/${slug}`}>{t}</Link>)}</nav>
          <div className="footco">
            <b>{PERUSAHAAN.namaHukum}</b>
            <p>Berdiri sejak {PERUSAHAAN.tahunBerdiri} · gudang dan kantor di {PERUSAHAAN.kantor.map((k) => k.kota).join(", ")}</p>
            <p><Link href="/kontak">Alamat lengkap</Link> · {PERUSAHAAN.wa.map((w) => w.tampil).join(" / ")}</p>
            <p><a href={`mailto:${PERUSAHAAN.email}`}>{PERUSAHAAN.email}</a></p>
            {process.env.GOOGLE_REVIEW_URL && <p><a href={process.env.GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer">Puas dengan layanan kami? Beri ulasan di Google</a></p>}
            <p className="footsoc">Ikuti kami</p>
            <Sosmed />
          </div>
          <small>© {new Date().getFullYear()} Kamil Logistik Express</small>
        </div>
      </footer>
      {GTM_ID && <GoogleTag id={GTM_ID} />}
      <Gerak />
      <AutoLabel />
      <ChatBot />
      <TabBar tabs={TABS} variant="pub" />
    </ToastProvider>
  );
}

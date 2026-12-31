import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import StatRow from "@/components/StatRow";
import MvPesan from "@/components/MvPesan";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { MV_BACA, type SJ, type Vendor } from "@/lib/mv";

export const metadata: Metadata = { title: "Divisi MV" };

export default async function BerandaMV({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string }> }) {
  const me = await requireRole(MV_BACA); const sp = await searchParams;
  const finance = me.role === "FINANCE", master = me.role === "MV_MASTER";
  const [aktif, usulan, belum, sj, kir_] = await Promise.all([
    staffRpc<Vendor[]>("mv_vendor_list", { p_status: "AKTIF" }),
    staffRpc<Vendor[]>("mv_vendor_list", { p_status: "BELUM_VERIFIKASI" }),
    staffRpc<unknown[]>("mv_alloc_list", { p_status: "BELUM", p_limit: 200 }),
    finance ? Promise.resolve({ data: null, error: null }) : staffRpc<{ items: SJ[]; terlambat: number }>("mv_sj_list"),
    finance || me.role === "OWNER" ? Promise.resolve({ data: null, error: null }) : staffRpc<{ belumDibaca: number }>("mv_vendor_inbox", { p_only_unread: true, p_limit: 1 }),
  ]);
  const antre = finance ? { data: null } : await staffRpc<{ allocId: string | null; hari: number }[]>("sortir_mv_antrean");
  const nSortir = (antre.data ?? []).length, nTahan = (antre.data ?? []).filter((x) => x.hari >= 3).length;
  const nBelum = (belum.data ?? []).length;
  const galat = aktif.error ?? belum.error ?? (finance ? null : sj.error);
  const belumBaca = kir_.data?.belumDibaca ?? 0;
  const kota = me.branchName ?? "";
  const kir = (m: string, t: string, d: string) => ({ href: `/app/mv/tracking?m=${m}`, icon: m === "UDARA" ? "plane" : m === "LAUT" ? "ship" : "truck", t, d });
  const WIL = "Sumatera, Jawa, Bali, NTB dan NTT, Kalimantan, dan Sulawesi Utara.";
  // MV kota: kerja harian untuk kiriman keluar dari cabangnya sendiri
  const menuMV = [
    { href: "/app/mv/sortir", icon: "flip", t: "Kiriman dari sortir", d: "Resi dari gudang hub: pilih vendor, serahkan surat jalan, dan selesaikan dengan foto penerima." },
    { href: "/app/mv/pelabuhan", icon: "ship", t: "Kota tanpa cabang", d: "Vendor mengambil di pelabuhan: catat pengambilan, kabar perjalanan, dan foto penerima." },
    { href: "/app/mv/mitra", icon: "users", t: "Pantau mitra", d: "Barang yang diserahkan ke vendor mitra: serah surat jalan, perjalanan, tiba, sampai surat jalan kembali." },
    kir("DARAT", "Kiriman darat", `Per wilayah: ${WIL} Lengkap dengan penjualan, modal (HPP), dan margin.`),
    kir("LAUT", "Kiriman laut", `Per wilayah: ${WIL}`),
    kir("UDARA", "Kiriman udara", `Per wilayah: ${WIL}`),
  ];
  // MV Master: pemantau lintas cabang, hanya melihat
  const menuMaster = [
    { href: "/app/mv/mitra", icon: "users", t: "Pantau mitra semua kota", d: "Barang di tangan vendor mitra dan surat jalan yang belum kembali. Hanya lihat." },
    { href: "/app/mv/penjualan?b=1", icon: "chart", t: "Bandingkan antar kota", d: "Penjualan, modal (HPP), dan margin Jakarta, Makassar, dan Surabaya berdampingan." },
    { href: "/app/mv/tracking?m=DARAT", icon: "pin", t: "Kiriman semua kota", d: "Darat, laut, dan udara per wilayah, bisa disaring per kota. Hanya lihat." },
    { href: "/app/mv/alokasi", icon: "truck", t: "Alokasi dan HPP semua kota", d: "Melihat vendor dan HPP yang diisi MV tiap kota. Hanya lihat." },
    { href: "/app/mv/vendor", icon: "users", t: "Daftar vendor semua kota", d: "Vendor dan rutenya yang dicatat MV tiap kota. Hanya lihat." },
    { href: "/app/mv/sj", icon: "file", t: "SJ balik semua kota", d: "Surat jalan balik yang terlambat di kota mana pun. Hanya lihat." },
  ];
  const menuFinance = [
    { href: "/app/mv/vendor", icon: "users", t: "Vendor dan tagihan vendor", d: "Daftar vendor dan pembayaran HPP." },
    { href: "/app/mv/alokasi", icon: "truck", t: "Alokasi dan HPP", d: "HPP tiap resi untuk dicocokkan dan dikunci." },
    { href: "/app/mv/penjualan", icon: "chart", t: "Penjualan dan margin", d: "Penjualan, modal, dan margin tiap kota." },
    { href: "/app/keuangan/sj", icon: "file", t: "SJ dari MV", d: "Surat jalan balik yang sudah diserahkan MV ke Finance." },
  ];
  const menu = finance ? menuFinance : master ? menuMaster : menuMV;
  const judul = master ? "MV Master (pemantau)" : finance ? "Divisi MV" : `Divisi MV ${kota}`.trim();
  const sub = master ? "Memantau semua kota dan membandingkan margin. Hanya melihat: alokasi, HPP, dan vendor dikerjakan MV tiap kota."
    : finance ? "Vendor, HPP, dan penjualan untuk pencocokan keuangan."
    : `Kiriman keluar dari ${kota || "cabang Anda"}: pilih vendor, isi HPP, dan pantau penjualan serta margin.`;
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <div className="pghead"><div><h1>{judul}</h1><p className="muted">{sub}</p></div></div>
      <MvPesan ok={sp.ok} e={sp.e} galat={[galat]} />
      <StatRow items={[
        { ikon: "truck", n: aktif.data ? aktif.data.length : "-", label: "Vendor aktif", href: "/app/mv/vendor?s=AKTIF" },
        { ikon: "clock", n: usulan.data ? usulan.data.length : "-", label: "Vendor belum diverifikasi", sub: master ? "Dipantau saja" : "Anda verifikasi sendiri", warm: true, href: "/app/mv/vendor?s=DIUSULKAN" },
        { ikon: "alert", n: belum.data ? (nBelum >= 200 ? "200+" : nBelum) : "-", label: "Resi belum diberi vendor", warm: true, href: "/app/mv/alokasi?st=BELUM" },
        { ikon: "file", n: finance ? "-" : sj.data ? sj.data.terlambat : "-", label: "SJ terlambat", warm: true, href: finance ? "/app/keuangan/sj" : "/app/mv/sj?st=TERLAMBAT" },
      ]} />
      {nSortir > 0 && <Link href="/app/mv/sortir" className={nTahan > 0 ? "err" : "banner"} role="status"><b>{nSortir} resi dari sortir gudang menunggu.</b>{nTahan > 0 ? ` ${nTahan} sudah tertahan 3 hari atau lebih.` : ""} Buka Kiriman dari sortir.</Link>}
      {!master && belumBaca > 0 && <Link href="/app/mv/kiriman" className="hint" role="status">{belumBaca} foto atau laporan vendor belum dibaca. Buka Foto vendor.</Link>}
      <div className="admgrid stagger">
        {menu.map((i) => (
          <Link key={i.t} href={i.href} className="card lift admcard">
            <span className="ic"><Icon name={i.icon} size={26} /></span>
            <span><b>{i.t}</b><small>{i.d}</small></span>
            <Icon name="arrow" size={20} />
          </Link>
        ))}
      </div>
    </main>
  );
}

import TombolKonfirmasi from "./ui/Konfirmasi";
import { OWNER_VIEW, ROLE_LABEL } from "@kamil/core";
import Sidebar from "./Sidebar";
import StaffHeader from "./StaffHeader";
import FotoWajah from "./FotoWajah";
import { PERAN_CARI } from "@/lib/peranCari";
import LoncengTugas from "./LoncengTugas";
import PakaiHalaman from "./PakaiHalaman";
import TabBar from "./TabBar";
import Icon from "./Icon";
import Gerak from "./Gerak";
import AutoLabel from "./AutoLabel";
import { keluar } from "@/app/app/actions";
import { initials, sapaan, rapikanNama } from "@/lib/ui";
import { NavIndukProvider } from "./NavInduk";
import PanduanAwal from "./PanduanAwal";
import { grupPusat, PERAN_PUSAT, PILAR_FINANCE, tabsGrup, topikTab } from "@/lib/pusat";
import TabTopik from "./TabTopik";
import PolesUI from "./PolesUI";
import PaletPerintah from "./PaletPerintah";
import TombolPalet from "./TombolPalet";
import KelasApp from "./KelasApp";

type Tab = { href: string; label: string; icon: string; badge?: number; featured?: boolean; also?: string[]; grup?: string; sec?: string };

export type Me = { userId?: string; name: string; role: string; branchName: string | null; depoJenis?: "CURAH" | "KONTAINER" | null };

export default function StaffShell({ me, pending, children, forceFull, tertunda = [] }: { me: Me; pending: number; children: React.ReactNode; forceFull?: boolean; tertunda?: { href: string; n: number }[] }) {
  const owner = OWNER_VIEW.includes(me.role);
  const pantau = me.role === "OWNER"; // hanya memantau: menu pengelolaan disembunyikan
  // Menu bawah di HP: tombol kerja utama + satu tombol per kelompok fitur. Menu samping di komputer: bagian bertajuk per kelompok.
  const lurus: Tab[] = me.role === "HRD"
    ? [{ href: "/app/lamaran", label: "Rekrutmen", icon: "users", also: ["/app/rekrutmen"] }, { href: "/app/karyawan", label: "Absensi", icon: "clock", also: ["/app/absen/qr", "/app/absen/tinjau", "/app/karyawan/cabang"] }, { href: "/app/pegawai", label: "Pegawai", icon: "user" }]
    : me.role === "FINANCE"
    ? PILAR_FINANCE.map((p) => ({ href: p.tabs[0]!.href, label: p.label, icon: p.icon, also: p.tabs.map((x) => x.href) }))
    : me.role === "FINANCE_CABANG"
    ? [{ href: "/app", label: "Beranda", icon: "home" }, { href: "/app/pengeluaran", label: "Biaya", icon: "cash" }, { href: "/app/inventaris", label: "Aset", icon: "layers" }, { href: "/app/akun", label: "Akun", icon: "user" }]
    : me.role === "MARKETING"
    ? [{ href: "/app/marketing", label: "Penjualan", icon: "chart" }, { href: "/app/marketing/prospek", label: "Prospek", icon: "users" }, { href: "/app/marketing/penawaran", label: "Penawaran", icon: "calc" }]
    : me.role === "KEPALA_CABANG"
    ? [{ href: "/app", label: "Beranda", icon: "home" }, { href: "/app/arus", label: "Masuk keluar", icon: "swap" }, { href: "/app/laporan-cabang", label: "Laporan", icon: "chart", also: ["/app/marketing"] }, { href: "/app/akun", label: "Akun", icon: "user" }]
    : me.role === "KEPALA_OPS"
    ? [{ href: "/app/operasi", label: "Tugas", icon: "layers" }, { href: "/app/sj-driver", label: "Surat jalan", icon: "file" }, { href: "/app/armada", label: "Armada", icon: "truck" }, { href: "/app/lokasi-driver", label: "Driver", icon: "pin" }, { href: "/app/akun", label: "Akun", icon: "user" }]
    : me.role === "MITRA_POS"
    ? [{ href: "/app/baru", label: "Resi", icon: "plus" }, { href: "/app/manifest", label: "Manifest", icon: "layers" }, { href: "/app/kapal", label: "Kapal", icon: "ship" }, { href: "/app/kas", label: "Tutup kas", icon: "lock" }, { href: "/app/bayar-tujuan", label: "Bayar", icon: "cash" }, { href: "/app/pusat", label: "Lainnya", icon: "grid", also: ["/app/cari", "/app/dari-driver", "/app/dari-depo", "/app/log", "/app/ops", "/app/wa", "/app/tindak-lanjut", "/app/stok"] }]
    : me.role === "DRIVER"
    ? [{ href: "/app", label: "Tugas", icon: "box", also: ["/app/tugas"] }, { href: "/app/serah", label: "Serah", icon: "swap", badge: pending }, { href: "/app/pindai", label: "Pindai", icon: "scan", featured: true }, { href: "/app/catat", label: "Catat", icon: "plus" }, { href: "/app/riwayat", label: "Riwayat", icon: "chart" }]
    : me.role === "DEPO"
    ? [{ href: "/app", label: "Beranda", icon: "home" }, { href: "/app/depo/masuk", label: "Akan tiba", icon: "down" }, { href: "/app/depo/muat", label: me.depoJenis === "CURAH" ? "Muatan" : "Kontainer", icon: "box", also: ["/app/manifest", "/app/timbang"] }, { href: "/app/pindai", label: "Pindai", icon: "scan", featured: true }, { href: "/app/depo/langsung", label: "Masuk", icon: "plus" }, { href: "/app/kapal", label: "Kapal", icon: "ship" }]
    : me.role === "CS_SALES"
    ? [{ href: "/app", label: "Beranda", icon: "home" }, { href: "/app/klaim", label: "Klaim", icon: "shield" }]
    : me.role === "MV" || me.role === "MV_MASTER"
    ? [{ href: "/app/mv", label: "Beranda", icon: "home" }, { href: "/app/mv/alokasi", label: "Alokasi", icon: "truck", also: ["/app/mv/vendor"] }, { href: "/app/mv/mitra", label: "Mitra", icon: "users" }, { href: "/app/mv/tracking", label: "Pantau", icon: "pin" }, { href: "/app/mv/sj", label: "SJ", icon: "file", also: ["/app/mv/tanda-terima"] }]
    : owner
    ? [{ href: "/app", label: "Pantauan", icon: "chart" }, ...(pantau ? [{ href: "/app/keputusan", label: "Keputusan", icon: "alert" }] : [])]
    : me.role === "KONTEN"
    ? [{ href: "/app/konten", label: "Konten", icon: "grid" }, { href: "/app/konten/artikel", label: "Artikel", icon: "list" }, { href: "/app/konten/profil", label: "Profil web", icon: "file" }, { href: "/app/akun", label: "Akun", icon: "user" }]
    : [
        { href: "/app", label: "Beranda", icon: "home" },
        ...(me.role === "HUB_MANAGER" ? [{ href: "/app/stok", label: "Stok", icon: "box" }, { href: "/app/timbang", label: "Timbang", icon: "scale", also: ["/app/terima"] }] : []),
        ...(me.role === "MITRA_POS" ? [{ href: "/app/baru", label: "Resi baru", icon: "plus" }] : []),
        ...(["MITRA_POS", "CONTAINER_DRIVER"].includes(me.role) ? [{ href: "/app/manifest", label: "Manifest", icon: "layers" }] : []),
        ...(me.role !== "MITRA_POS" ? [{ href: "/app/pindai", label: "Pindai", icon: "scan", featured: true }] : []),
        ...(me.role === "HUB_MANAGER" ? [{ href: "/app/sortir", label: "Sortir", icon: "flip" }] : []),
        ...(!["MITRA_POS", "HUB_MANAGER", "DRIVER"].includes(me.role) ? [{ href: "/app/serah", label: "Serah", icon: "swap", badge: pending }] : []),
      ];
  const klaim = lurus.flatMap((t) => [t.href, ...(t.also ?? [])]);
  // Menu bawah maksimal 7 tombol supaya muat di HP tanpa digeser. Bila lebih, tombol kerja dibatasi 6 dan sisanya dilipat jadi satu tombol "Pusat".
  const grupTab = PERAN_PUSAT.includes(me.role) && me.role !== "MITRA_POS" ? tabsGrup(me.role, klaim) : [];
  const terlalu = lurus.length + grupTab.length > 7 && grupTab.length > 0;
  const utama = terlalu ? lurus.slice(0, 6) : lurus;
  const dilipat = terlalu ? lurus.slice(6) : [];
  const grupRingkas = terlalu
    ? [{ href: grupTab[0]!.href, label: "Pusat", icon: "grid", grup: grupTab[0]!.grup, also: [...dilipat.flatMap((t) => [t.href, ...(t.also ?? [])]), ...grupTab.flatMap((x) => ["/app/pusat", ...(x.also ?? [])])] }]
    : grupTab;
  const semuaBawah: Tab[] = [...utama, ...grupRingkas];
  // Tombol Pindai selalu di tengah menu bawah supaya mudah dijangkau jempol dan tidak terpotong di tepi layar.
  const idxPindai = semuaBawah.findIndex((t) => t.featured);
  const tabsBawah: Tab[] = idxPindai < 0 ? semuaBawah : (() => { const a = semuaBawah.filter((_, i) => i !== idxPindai); a.splice(Math.floor(semuaBawah.length / 2), 0, semuaBawah[idxPindai]!); return a; })();
  const navAll = me.role === "KONTEN" || me.role === "MARKETING" ? lurus : [
    ...lurus.map((t) => ({ ...t, featured: false })),
    ...(PERAN_PUSAT.includes(me.role) ? grupPusat(me.role).grup.flatMap((g) => g.items.filter((i) => !klaim.includes(i.href)).map((i) => ({ href: i.href, label: i.t, icon: i.icon, sec: g.judul }))) : []),
  ].filter((t, i, a) => a.findIndex((x) => x.href === t.href) === i);
  const navPemilik: Tab[] = [...lurus.map((t) => ({ ...t, featured: false })), ...grupTab.map((g) => ({ href: g.href, label: g.label, icon: g.icon, also: g.also })), { href: "/app/cari", label: "Cari resi", icon: "search" }, { href: "/app/akun", label: "Akun", icon: "user" }];
  const navSamping = owner ? navPemilik : navAll;
  const role = (ROLE_LABEL[me.role] ?? me.role) + (me.role === "DEPO" && me.depoJenis ? (me.depoJenis === "CURAH" ? " (kapal curah)" : " (kapal kargo kontainer)") : "");
  const tanggal = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Makassar" }).format(new Date());
  // Penanda angka tugas yang menunggu: dijumlahkan ke tombol menu yang memuat halaman tugas itu.
  const tanda = (t: Tab): Tab => {
    const hrefs = [t.href, ...(t.also ?? [])];
    const n = tertunda.filter((x) => hrefs.some((h) => h !== "/app" && (x.href === h || x.href.startsWith(h + "/")))).reduce((a, x) => a + Number(x.n), 0);
    return n > 0 ? { ...t, badge: (t.badge ?? 0) + n } : t;
  };
  const tabBawahTanda = tabsBawah.map(tanda);
  const samingTanda = navSamping.map(tanda);
  // HP: lebih dari 5 tombol diringkas jadi 4 tombol kerja + "Lainnya" (panel dari bawah berisi semua menu lain).
  const PILIH: Record<string, string[]> = { HUB_MANAGER: ["/app", "/app/stok", "/app/pindai", "/app/sortir"] };
  const ringkas = tabBawahTanda.length > 5;
  const tampil = !ringkas ? tabBawahTanda : PILIH[me.role] ? tabBawahTanda.filter((t) => PILIH[me.role]!.includes(t.href)) : tabBawahTanda.slice(0, 4);
  const sisa: Tab[] = [...samingTanda, { href: "/app/tugas-saya", label: "Tugas saya", icon: "bell" }, { href: "/app/akun", label: "Akun", icon: "user" }]
    .filter((t, i, a) => !tampil.some((x) => x.href === t.href) && a.findIndex((x) => x.href === t.href) === i)
    .map((t) => (["/app/tugas-saya", "/app/akun", "/app/cari"].includes(t.href) ? { ...t, sec: "Saya" } : t))
    .map((t) => ({ ...t, grup: grupTab.find((g) => g.href === t.href)?.grup, label: t.href === "/app/pusat" ? "Semua menu" : t.label }));
  const laci = ringkas ? { items: sisa, kaki: <form action={keluar}><TombolKonfirmasi bahaya className="btn ghost block danger" judul="Keluar dari aplikasi?" pesan="Anda perlu masuk lagi dengan email dan kata sandi." labelYa="Ya, keluar" steps={["Keluar…"]}><Icon name="out" size={18} /> Keluar</TombolKonfirmasi></form> } : undefined;
  const tabHrefs = tabsBawah.map((t) => t.href);
  const induk = tabsBawah.find((t) => t.grup)?.href ?? tabHrefs[0] ?? "/app";
  return (
    <NavIndukProvider tabs={tabHrefs} induk={induk}>
    <div className="appshell has-tabbar">
      {/* Saat dimuat dari server: kelas terpasang sebelum layar digambar, jadi tema tidak berkedip. */}
      <script dangerouslySetInnerHTML={{ __html: "document.body.classList.add('di-app')" }} />
      <KelasApp />
      <Sidebar tabs={samingTanda} footer={<>
        <LoncengTugas varian="sisi" />
        <div className="who">
          <div className="whorow"><span className="avatar">{initials(me.name)}<FotoWajah id={me.userId} /></span><div><b>{rapikanNama(me.name)}</b><small>{role}{me.branchName ? ` · ${me.branchName}` : ""}</small></div></div>
          <form action={keluar}><TombolKonfirmasi bahaya className="sout" judul="Keluar dari aplikasi?" pesan="Anda perlu masuk lagi dengan email dan kata sandi." labelYa="Ya, keluar" steps={["Keluar…"]}><Icon name="out" size={18} /> Keluar</TombolKonfirmasi></form>
        </div></>
      } />
      <div className="appmain">
        <StaffHeader name={rapikanNama(me.name)} role={role} branch={me.branchName} greet={sapaan()} initials={initials(me.name)} userId={me.userId} forceFull={forceFull} bisaCari={PERAN_CARI.includes(me.role)} />
        <div className="dtop">
          <div><b>{sapaan()}, {rapikanNama(me.name)}</b><small>{tanggal}</small></div>
          <div className="dtop-r"><TombolPalet /><span className="rolechip dk"><Icon name="shield" size={14} /> {role}{me.branchName ? ` · ${me.branchName}` : " · Semua cabang"}</span></div>
        </div>
        {(owner || me.role === "FINANCE") && <TabTopik topik={topikTab(me.role)} pusat={owner} />}
        {children}
        <PaletPerintah items={samingTanda.map((t) => ({ href: t.href, label: t.label, icon: t.icon }))} bisaCari={PERAN_CARI.includes(me.role)} />
        <PakaiHalaman />
        <Gerak />
        <PolesUI />
        <AutoLabel />
        {me.userId && <PanduanAwal userId={me.userId} role={me.role} />}
      </div>
      <TabBar tabs={tampil} laci={laci} />
    </div>
    </NavIndukProvider>
  );
}

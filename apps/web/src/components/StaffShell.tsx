import { CAN_CREATE_ORDER, OWNER_VIEW, ROLE_LABEL } from "@kamil/core";
import Sidebar from "./Sidebar";
import StaffHeader from "./StaffHeader";
import TabBar from "./TabBar";
import Icon from "./Icon";
import Gerak from "./Gerak";
import AutoLabel from "./AutoLabel";
import { keluar } from "@/app/app/actions";
import { initials, sapaan, rapikanNama } from "@/lib/ui";
import { NavIndukProvider } from "./NavInduk";
import PanduanAwal from "./PanduanAwal";
import { grupPusat, PERAN_PUSAT, tabsGrup, topikTab } from "@/lib/pusat";
import TabTopik from "./TabTopik";
import PolesUI from "./PolesUI";

type Tab = { href: string; label: string; icon: string; badge?: number; featured?: boolean; also?: string[]; grup?: string; sec?: string };

export type Me = { userId?: string; name: string; role: string; branchName: string | null };

export default function StaffShell({ me, pending, children, forceFull }: { me: Me; pending: number; children: React.ReactNode; forceFull?: boolean }) {
  const owner = OWNER_VIEW.includes(me.role);
  const pantau = me.role === "OWNER"; // hanya memantau: menu pengelolaan disembunyikan
  const finance = owner || me.role === "MITRA_POS";
  // Menu bawah di HP: tombol kerja utama + satu tombol per kelompok fitur. Menu samping di komputer: bagian bertajuk per kelompok.
  const lurus: Tab[] = me.role === "HRD"
    ? [{ href: "/app/rekrutmen", label: "Dashboard", icon: "chart" }, { href: "/app/lamaran", label: "Lamaran", icon: "users" }, { href: "/app/karyawan", label: "Absensi", icon: "clock", also: ["/app/absen/qr", "/app/karyawan/cabang"] }, { href: "/app/pegawai", label: "Pegawai", icon: "user" }]
    : me.role === "FINANCE"
    ? [{ href: "/app/keuangan", label: "Keuangan", icon: "cash" }, { href: "/app/keuangan/belum-ditagih", label: "Invoice", icon: "plus" }, { href: "/app/tagihan", label: "Tagihan", icon: "file" }, { href: "/app/laporan", label: "Laporan", icon: "chart" }, { href: "/app/margin", label: "Margin", icon: "tag" }, { href: "/app/laba-rugi", label: "Laba rugi", icon: "chart" }, { href: "/app/keuangan/kehadiran", label: "Kehadiran", icon: "clock" }, { href: "/app/keuangan/input-absen", label: "Input absen", icon: "user" }]
    : me.role === "CS_SALES"
    ? [{ href: "/app", label: "Beranda", icon: "home" }, { href: "/app/jemput", label: "Jemput", icon: "truck" }, { href: "/app/klaim", label: "Klaim", icon: "shield" }]
    : me.role === "MV" || me.role === "MV_MASTER"
    ? [{ href: "/app/mv", label: "Beranda", icon: "home" }, { href: "/app/mv/alokasi", label: "Alokasi", icon: "truck", also: ["/app/mv/vendor"] }, { href: "/app/mv/tracking", label: "Kiriman", icon: "pin" }, { href: "/app/mv/sj", label: "SJ", icon: "file", also: ["/app/mv/tanda-terima"] }]
    : owner
    ? [{ href: "/app", label: "Pantauan", icon: "chart" }]
    : me.role === "KONTEN"
    ? [{ href: "/app/konten", label: "Konten", icon: "grid" }, { href: "/app/akun", label: "Akun", icon: "user" }]
    : [
        { href: "/app", label: "Beranda", icon: "home" },
        ...(["MITRA_POS", "DEPO"].includes(me.role) ? [{ href: "/app/baru", label: "Resi baru", icon: "plus" }] : []),
        ...(["WAREHOUSE", "DEPO"].includes(me.role) ? [{ href: "/app/timbang", label: "Timbang", icon: "scale" }] : []),
        ...(["MITRA_POS", "DEPO", "HUB_MANAGER", "WAREHOUSE", "DRIVER"].includes(me.role) ? [{ href: "/app/arus", label: "Arus", icon: "ship" }] : []),
        ...(["MITRA_POS", "DEPO", "HUB_MANAGER", "WAREHOUSE", "CONTAINER_DRIVER"].includes(me.role) ? [{ href: "/app/manifest", label: "Manifest", icon: "layers" }] : []),
        { href: "/app/pindai", label: "Pindai", icon: "scan", featured: true },
        ...(me.role === "MITRA_POS" ? [{ href: "/app/tagihan", label: "Tagihan", icon: "file" }] : me.role === "DEPO" ? [] : [{ href: "/app/serah", label: "Serah", icon: "swap", badge: pending }]),
      ];
  const klaim = lurus.flatMap((t) => [t.href, ...(t.also ?? [])]);
  // Menu bawah maksimal 7 tombol supaya muat di HP tanpa digeser. Bila lebih, tombol kerja dibatasi 6 dan sisanya dilipat jadi satu tombol "Pusat".
  const grupTab = PERAN_PUSAT.includes(me.role) ? tabsGrup(me.role, klaim) : [];
  const terlalu = lurus.length + grupTab.length > 7 && grupTab.length > 0;
  const utama = terlalu ? lurus.slice(0, 6) : lurus;
  const dilipat = terlalu ? lurus.slice(6) : [];
  const grupRingkas = terlalu
    ? [{ href: grupTab[0]!.href, label: "Pusat", icon: "grid", grup: grupTab[0]!.grup, also: [...dilipat.flatMap((t) => [t.href, ...(t.also ?? [])]), ...grupTab.flatMap((x) => ["/app/pusat", ...(x.also ?? [])])] }]
    : grupTab;
  const tabsBawah: Tab[] = [...utama, ...grupRingkas];
  const navAll = me.role === "KONTEN" ? lurus : [
    ...lurus.map((t) => ({ ...t, featured: false })),
    ...(PERAN_PUSAT.includes(me.role) ? grupPusat(me.role).grup.flatMap((g) => g.items.filter((i) => !klaim.includes(i.href)).map((i) => ({ href: i.href, label: i.t, icon: i.icon, sec: g.judul }))) : []),
  ].filter((t, i, a) => a.findIndex((x) => x.href === t.href) === i);
  const navPemilik: Tab[] = [...lurus.map((t) => ({ ...t, featured: false })), ...grupTab.map((g) => ({ href: g.href, label: g.label, icon: g.icon, also: g.also })), { href: "/app/cari", label: "Cari resi", icon: "search" }, { href: "/app/akun", label: "Akun", icon: "user" }];
  const navSamping = owner ? navPemilik : navAll;
  const role = ROLE_LABEL[me.role] ?? me.role;
  const tanggal = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Makassar" }).format(new Date());
  const tabHrefs = tabsBawah.map((t) => t.href);
  const induk = tabsBawah.find((t) => t.grup)?.href ?? tabHrefs[0] ?? "/app";
  return (
    <NavIndukProvider tabs={tabHrefs} induk={induk}>
    <div className="appshell has-tabbar">
      <Sidebar tabs={navSamping} footer={
        <div className="who">
          <div className="whorow"><span className="avatar">{initials(me.name)}</span><div><b>{rapikanNama(me.name)}</b><small>{role}{me.branchName ? ` · ${me.branchName}` : ""}</small></div></div>
          <form action={keluar}><button className="sout"><Icon name="out" size={18} /> Keluar</button></form>
        </div>
      } />
      <div className="appmain">
        <StaffHeader name={rapikanNama(me.name)} role={role} branch={me.branchName} greet={sapaan()} initials={initials(me.name)} forceFull={forceFull} />
        <div className="dtop">
          <div><b>{sapaan()}, {rapikanNama(me.name)}</b><small>{tanggal}</small></div>
          <span className="rolechip dk"><Icon name="shield" size={14} /> {role}{me.branchName ? ` · ${me.branchName}` : " · Semua cabang"}</span>
        </div>
        {owner && <TabTopik topik={topikTab(me.role)} />}
        {children}
        <Gerak />
        <PolesUI />
        <AutoLabel />
        {me.userId && <PanduanAwal userId={me.userId} role={me.role} />}
      </div>
      <TabBar tabs={tabsBawah} />
    </div>
    </NavIndukProvider>
  );
}

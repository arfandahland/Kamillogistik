import type { Metadata } from "next";
import { PERAN_BARU, PERAN_KETERANGAN, PERAN_TANPA_CABANG, ROLE_LABEL } from "@kamil/core";
import Icon from "@/components/Icon";
import SubmitButton from "@/components/SubmitButton";
import { requireOwner } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { tanggalWaktu } from "@/lib/brand";
import { buatPetugas, resetSandi, ubahPetugas, ubahStatusPetugas } from "../admin-actions";
import BackLink from "@/components/BackLink";
import Pager from "@/components/Pager";
import { halamanDari } from "@/lib/halaman";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";

export const metadata: Metadata = { title: "Daftar Petugas" };
type S = { id: string; name: string; email: string; role: string; branchName: string | null; depoJenis?: string | null; status: string; lastLogin: string | null };
type P = { id: string; name: string; type: string; city: string; status: string };

export default async function Petugas({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string; hal?: string }> }) {
  const me = await requireOwner(); const sp = await searchParams;
  const [s, p] = await Promise.all([staffRpc<S[]>("owner_list_staff"), staffRpc<P[]>("owner_list_partners")]);
  const pg = halamanDari(s.data ?? [], sp.hal);
  const branches = (p.data ?? []).filter((x) => x.status === "ACTIVE");
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>Petugas</h1><p className="muted">Akun kasir, gudang, driver, dan lainnya. Ketuk satu untuk mengatur status atau kata sandinya.</p></div></div>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}{sp.e && <div className="err" role="alert">{sp.e}</div>}{s.error && <div className="err">{s.error}</div>}
      <details className="card admnew" open={!!sp.e}>
        <summary><Icon name="plus" size={20} /> Tambah petugas baru</summary>
        <form action={buatPetugas}>
          <label className="f">Nama lengkap</label><input name="nama" required />
          <label className="f">Email untuk masuk</label><input name="email" type="email" inputMode="email" autoCapitalize="none" required />
          <label className="f">Peran</label>
          <select name="peran" defaultValue="DRIVER">{PERAN_BARU.flatMap((k) => k === "DEPO" ? [<option key="DEPO_CURAH" value="DEPO_CURAH">Admin depo kapal curah</option>, <option key="DEPO_KONTAINER" value="DEPO_KONTAINER">Admin depo kapal kargo kontainer</option>] : [<option key={k} value={k}>{k === "SUPER_ADMIN" ? "Admin pusat (akses penuh)" : ROLE_LABEL[k]}</option>])}</select>
          <p className="hint">{PERAN_TANPA_CABANG.map((k) => `${k === "SUPER_ADMIN" ? "Admin pusat" : ROLE_LABEL[k]}: ${PERAN_KETERANGAN[k]}`).join(" ")}</p>
          <label className="f">Bekerja di (wajib untuk MV, Kasir, Admin depo, gudang, dan driver; kosongkan hanya untuk Admin pusat, Pemilik, Finance, HRD, Konten, dan MV Master)</label>
          <select name="cabang" defaultValue=""><option value="">Tidak terikat cabang</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.city})</option>)}</select>
          <label className="f">Sandi sementara</label><input name="sandi" autoComplete="off" placeholder="Minimal 8, ada huruf dan angka" required />
          <p className="hint">Beri tahu sandi ini kepada petugas, lalu minta mereka menggantinya lewat menu Akun.</p>
          <SubmitButton className="btn green" style={{ marginTop: 12 }} steps={["Memeriksa data…", "Membuat akun aman…", "Menyiapkan hak akses…", "Mencatat perubahan…"]}>Buat akun petugas</SubmitButton>
        </form>
      </details>
      <div className="stagger">
        {pg.tampil.map((u) => (
          <details key={u.id} className="card admitem">
            <summary>
              <span className="ic"><Icon name="user" size={22} /></span>
              <span className="meta"><b>{u.name}</b><small>{ROLE_LABEL[u.role] ?? u.role}{u.role === "DEPO" && u.depoJenis ? (u.depoJenis === "CURAH" ? " · kapal curah" : " · kapal kargo kontainer") : ""}{u.branchName ? ` · ${u.branchName}` : ""}</small><small>{u.email} · {u.lastLogin ? `terakhir masuk ${tanggalWaktu(u.lastLogin)}` : "belum pernah masuk"}</small></span>
              <span className={`pill ${u.status === "ACTIVE" ? "done" : "late"}`}>{u.status === "ACTIVE" ? "Aktif" : "Nonaktif"}</span>
            </summary>
            <div className="admbody">
              <form action={ubahPetugas} style={{ marginBottom: 14 }}>
                <input type="hidden" name="id" value={u.id} />
                <label className="f">Nama lengkap</label><input name="nama" defaultValue={u.name} required minLength={2} />
                <label className="f">Peran</label>
                <select name="peran" defaultValue={u.role}>{(PERAN_BARU as readonly string[]).includes(u.role) ? PERAN_BARU.map((k) => <option key={k} value={k}>{k === "SUPER_ADMIN" ? "Admin pusat (akses penuh)" : ROLE_LABEL[k]}</option>) : <option value={u.role}>{ROLE_LABEL[u.role] ?? u.role} (akun lama)</option>}</select>
                <label className="f">Bekerja di</label>
                <select name="cabang" defaultValue={branches.find((b) => b.name === u.branchName)?.id ?? ""}><option value="">Tidak terikat cabang</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.city})</option>)}</select>
                <SubmitButton className="btn green" style={{ marginTop: 10 }} steps={["Memeriksa data…", "Menyimpan perubahan…"]}>Simpan perubahan data</SubmitButton>
              </form>
              <form action={resetSandi}><input type="hidden" name="id" value={u.id} /><label className="f">Ganti kata sandi petugas</label><input name="sandi" autoComplete="off" placeholder="Sandi baru, minimal 8, ada huruf dan angka" required />
                <SubmitButton className="btn ghost" style={{ marginTop: 10 }} steps={["Memeriksa sandi…", "Menyimpan sandi baru…"]}>Simpan sandi baru</SubmitButton></form>
              {u.id !== me.userId && (
                <form action={ubahStatusPetugas} style={{ marginTop: 14 }}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="aktif" value={u.status === "ACTIVE" ? "0" : "1"} />
                  <TombolKonfirmasi bahaya={u.status === "ACTIVE"} className={u.status === "ACTIVE" ? "btn ghost danger-outline" : "btn ghost"} judul={u.status === "ACTIVE" ? "Nonaktifkan petugas ini?" : "Aktifkan kembali petugas ini?"} pesan={u.status === "ACTIVE" ? "Petugas tidak bisa masuk ke aplikasi sampai diaktifkan kembali." : "Petugas bisa masuk lagi ke aplikasi."} labelYa={u.status === "ACTIVE" ? "Ya, nonaktifkan" : "Ya, aktifkan"} steps={["Memproses…"]}>{u.status === "ACTIVE" ? "Nonaktifkan petugas ini" : "Aktifkan kembali"}</TombolKonfirmasi></form>
              )}
            </div>
          </details>
        ))}
      </div>
      <Pager h={pg} path="/app/petugas" satuan="petugas" />
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { rupiah, tanggalWaktu } from "@/lib/brand";
import BackLink from "@/components/BackLink";
import SubmitButton from "@/components/SubmitButton";
import StatRow from "@/components/StatRow";
import Daftar from "@/components/Daftar";
import { tutupKas, cocokkanKas, selisihKas } from "./actions";
import { ST_KAS as ST, PILL_KAS as PILL } from "@/lib/kas";

export const metadata: Metadata = { title: "Tutup Kas" };
type Terbuka = { tunai: number; transfer: number; jumlah: number; rincian: { at: string; metode: string; jumlah: number; referensi: string | null; resiNo: string | null }[] };
type Tutup = { id: string; cabang: string; tanggal: string; tutupAt: string; kasir: string; peran: string; tunaiSistem: number; transfer: number; tunaiHitung: number; selisih: number; transaksi: number; catatan: string | null; status: string; dicocokkanAt: string | null; dicocokkanOleh: string | null; catatanFinance: string | null };
export default async function Kas({ searchParams }: { searchParams: Promise<{ s?: string; ok?: string; e?: string; hal?: string }> }) {
  const me = await requireRole(["MITRA_POS", "FINANCE", "SUPER_ADMIN", "OWNER"]);
  const sp = await searchParams;
  const kasir = me.role === "MITRA_POS" || me.role === "FINANCE_CABANG";
  const cocok = me.role === "FINANCE" || me.role === "SUPER_ADMIN";
  const status = ["TERKUNCI", "DICOCOKKAN", "SELISIH", "BERITA_ACARA"].includes(sp.s ?? "") ? sp.s! : kasir ? undefined : "TERKUNCI";
  const [t, l] = await Promise.all([kasir ? staffRpc<Terbuka>("kas_terbuka") : Promise.resolve({ data: null, error: null }), staffRpc<{ counts: Record<string, number>; items: Tutup[] }>("kas_list", { p_status: status ?? null })]);
  const rows = l.data?.items ?? [];
  const c = l.data?.counts ?? {};
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <div className="pghead"><div><h1>{kasir ? "Tutup kas" : "Kas cabang"}</h1>
        <p className="muted">{kasir ? "Pembayaran yang Anda catat hari ini. Hitung uang tunai di laci, lalu tutup kas. Setelah ditutup, catatannya terkunci dan dicocokkan Finance Pusat." : "Penutupan kas dari semua cabang. Cocokkan dengan mutasi rekening dan setoran, atau tandai bila ada selisih."}</p></div></div>
      {kasir && (
        <div className="banner">
          <b>Untuk apa halaman ini?</b> Dipakai sekali di akhir hari, supaya uang di laci sama dengan catatan aplikasi.
          <br />1. Hitung uang tunai di laci. 2. Tulis jumlahnya. 3. Tekan Tutup kas. Kalau jumlahnya beda, tulis alasannya.
        </div>)}
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}
      {(sp.e || l.error || t.error) && <div className="err" role="alert">{sp.e ?? l.error ?? t.error}</div>}
      {kasir && t.data && (
        <>
          <StatRow items={[
            { ikon: "cash", n: rupiah(t.data.tunai), label: "Tunai belum ditutup", sub: `${t.data.jumlah} pembayaran` },
            { ikon: "swap", n: rupiah(t.data.transfer), label: "Transfer belum ditutup", sub: "Dicocokkan dengan mutasi" },
          ]} />
          <div className="card stack">
            <b>Tutup kas sekarang</b>
            {t.data.rincian.length === 0 ? <p className="muted">Belum ada pembayaran baru untuk ditutup.</p> : (
              <>
                <Daftar param="rh" path="/app/kas" params={{ s: sp.s }} satuan="pembayaran" ukuran={8} tanpaCari tanpaSaring kelas="stack kasrinci" items={t.data.rincian.map((x, i) => <div key={i} className="row small kasbaris" style={{ justifyContent: "space-between", gap: 8 }}><span>{x.resiNo ?? "—"} · <span className="pill">{x.metode === "TUNAI" ? "Tunai" : "Transfer"}</span>{x.referensi ? ` · ${x.referensi}` : ""}</span><b className="mono">{rupiah(x.jumlah)}</b></div>)} />
                <form action={tutupKas} className="stack">
                  <div className="rbrow dua">
                    <div className="rbf"><label className="f" htmlFor="dihitung">Uang tunai yang Anda hitung (Rp)</label><input id="dihitung" name="dihitung" inputMode="numeric" required defaultValue={t.data.tunai} /></div>
                    <div className="rbf"><label className="f" htmlFor="catatan">Catatan (wajib bila berbeda dari sistem)</label><input id="catatan" name="catatan" maxLength={500} /></div>
                  </div>
                  <SubmitButton className="btn green" steps={["Menutup kas…"]}>Tutup kas</SubmitButton>
                </form>
              </>
            )}
          </div>
        </>
      )}
      {cocok && <StatRow items={[{ ikon: "clock", n: c.TERKUNCI ?? 0, label: "Menunggu dicocokkan", warm: (c.TERKUNCI ?? 0) > 0 }, { ikon: "alert", n: c.SELISIH ?? 0, label: "Selisih diperiksa", warm: (c.SELISIH ?? 0) > 0 }]} />}
      {!kasir && <div className="chips">{[["", "Semua"], ...Object.entries(ST)].map(([k, v]) => <Link key={k || "semua"} className={`chip${(status ?? "") === k ? " on" : ""}`} href={k ? `/app/kas?s=${k}` : "/app/kas"}>{v}</Link>)}</div>}
      {rows.length === 0 && <div className="card muted">Belum ada penutupan kas.</div>}
      <Daftar p={sp.hal} path="/app/kas" params={{ s: sp.s }} satuan="penutupan kas" ukuran={10} kelas="stack" items={rows.map((k) => (
        <div key={k.id} className="card stack">
          <div className="row" style={{ justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
            <div><b>{k.cabang} · {k.tanggal}</b><div className="muted small">{k.kasir} · {k.transaksi} pembayaran · ditutup {tanggalWaktu(k.tutupAt)}</div></div>
            <span className={`pill ${PILL[k.status]}`}>{ST[k.status]}</span>
          </div>
          <div className="row small" style={{ gap: 16, flexWrap: "wrap" }}>
            <span>Tunai sistem <b className="mono">{rupiah(k.tunaiSistem)}</b></span><span>Dihitung <b className="mono">{rupiah(k.tunaiHitung)}</b></span>
            <span>Transfer <b className="mono">{rupiah(k.transfer)}</b></span>
            <span>Selisih <b className="mono" style={{ color: k.selisih === 0 ? undefined : "var(--st-bad)" }}>{rupiah(k.selisih)}</b></span>
          </div>
          {k.catatan && <p className="muted small">Catatan kasir: {k.catatan}</p>}
          {k.dicocokkanAt && <p className="muted small">{ST[k.status]} oleh {k.dicocokkanOleh} · {tanggalWaktu(k.dicocokkanAt)}{k.catatanFinance ? ` · ${k.catatanFinance}` : ""}</p>}
          <div><Link className="btn ghost sm" href={`/app/kas/${k.id}`}>{k.status === "SELISIH" ? (kasir ? "Lihat dan jawab Finance" : "Periksa selisih") : "Lihat rincian"}</Link></div>
          {cocok && k.status === "TERKUNCI" && (
            <form className="row" style={{ gap: 8, flexWrap: "wrap" }}>
              <input type="hidden" name="id" value={k.id} />
              <input name="catatan" placeholder="Catatan (wajib bila selisih)" aria-label="Catatan" maxLength={500} style={{ flex: 1, minWidth: 180 }} />
              <button className="btn green" formAction={cocokkanKas}>Sudah cocok</button>
              <button className="btn ghost" formAction={selisihKas}>Tandai selisih</button>
            </form>
          )}
        </div>
      ))} />
    </main>
  );
}

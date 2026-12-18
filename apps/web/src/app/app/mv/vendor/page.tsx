import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import Ringkas from "@/components/Ringkas";
import Daftar from "@/components/Daftar";
import BackLink from "@/components/BackLink";
import MvPesan from "@/components/MvPesan";
import SubmitButton from "@/components/SubmitButton";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { daftarCabang, daftarWilayah } from "@/lib/mvdata";
import { MV_BACA, MV_TULIS, MODA_NAMA, VENDOR_JENIS, VENDOR_STATUS, href, pilih, rp, type TagihanVendor, type Vendor } from "@/lib/mv";
import { tanggalWaktu } from "@/lib/brand";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";
import { hapusRute, simpanVendor, tambahRute, tandaiLunasVendor, ubahStatusVendor } from "../actions";

export const metadata: Metadata = { title: "Vendor MV" };
const STATUS = [["", "Semua"], ["BELUM_VERIFIKASI", "Belum diverifikasi"], ["AKTIF", "Aktif"], ["NONAKTIF", "Nonaktif"], ["DITOLAK", "Ditolak"]] as const;
const JENIS = [["", "Semua jenis"], ["DARAT", "Darat"], ["LAUT", "Laut"], ["UDARA", "Udara"], ["MULTI", "Campuran"]] as const;

function FormVendor({ v, back }: { v?: Vendor; back: string }) {
  return (
    <form action={simpanVendor} className="mvform">
      <input type="hidden" name="back" value={back} />{v && <input type="hidden" name="id" value={v.id} />}
      <div className="rbrow">
        <div className="rbf"><label className="f">Nama vendor</label><input name="nama" required minLength={2} maxLength={120} defaultValue={v?.name ?? ""} /></div>
        <div className="rbf"><label className="f">Jenis layanan</label>
          <select name="jenis" defaultValue={v?.kind ?? "DARAT"}>{JENIS.slice(1).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></div>
      </div>
      <div className="rbrow">
        <div className="rbf"><label className="f">Nama kontak</label><input name="kontak" maxLength={80} defaultValue={v?.contact ?? ""} /></div>
        <div className="rbf"><label className="f">Nomor HP atau WhatsApp</label><input name="telepon" inputMode="tel" defaultValue={v?.phone ?? ""} /></div>
      </div>
      <div className="rbrow">
        <div className="rbf"><label className="f">Email</label><input name="email" type="email" autoCapitalize="none" defaultValue={v?.email ?? ""} /></div>
        <div className="rbf"><label className="f">Alamat</label><input name="alamat" maxLength={300} defaultValue={v?.address ?? ""} /></div>
      </div>
      <div className="rbrow">
        <div className="rbf"><label className="f">Nama bank</label><input name="bank" maxLength={60} defaultValue={v?.bank ?? ""} /></div>
        <div className="rbf"><label className="f">Nomor rekening</label><input name="rekening" inputMode="numeric" maxLength={40} defaultValue={v?.account ?? ""} /></div>
      </div>
      <div className="rbf"><label className="f">Catatan</label><textarea name="catatan" maxLength={500} defaultValue={v?.status === "DITOLAK" ? "" : v?.note ?? ""} /></div>
      <SubmitButton className="btn green" steps={["Memeriksa data…", "Menyimpan…"]}>{v ? "Simpan perubahan" : "Simpan vendor"}</SubmitButton>
    </form>
  );
}

export default async function VendorMV({ searchParams }: { searchParams: Promise<{ hal?: string; s?: string; j?: string; ok?: string; e?: string }> }) {
  const me = await requireRole(MV_BACA); const sp = await searchParams;
  const s = pilih(sp.s, ["BELUM_VERIFIKASI", "AKTIF", "NONAKTIF", "DITOLAK"] as const), j = pilih(sp.j, ["DARAT", "LAUT", "UDARA", "MULTI"] as const);
  const [r, cabang, wilayah, tg] = await Promise.all([staffRpc<Vendor[]>("mv_vendor_list", { p_status: s || null, p_kind: j || null }), daftarCabang(), daftarWilayah(), staffRpc<TagihanVendor[]>("mv_vendor_payables", {})]);
  const tagihan = new Map((tg.data ?? []).map((x) => [x.vendorId, x]));
  const totalBelum = (tg.data ?? []).reduce((a, x) => a + Number(x.belumLunas), 0), totalLunas = (tg.data ?? []).reduce((a, x) => a + Number(x.lunas), 0);
  const bisaBayar = ["FINANCE", "SUPER_ADMIN"].includes(me.role);
  const tulis = MV_TULIS.includes(me.role), master = me.role === "SUPER_ADMIN";
  const back = href("/app/mv/vendor", { s, j });
  const list = r.data ?? [];
  const kartu = (v: Vendor) => {
    const st = VENDOR_STATUS[v.status] ?? { label: v.status, kelas: "" };
    const bisaUbah = tulis && (master || v.mine === true);
    return (
      <Ringkas key={v.id} judul={v.name}
        ringkas={<span className="mvsum"><span className={`pill ${st.kelas}`}>{st.label}</span>{v.status === "AKTIF" && <span className={`pill ${v.verified ? "done" : "warn"}`}>{v.verified ? "Terverifikasi" : "Belum diverifikasi"}</span>}<span>{VENDOR_JENIS[v.kind] ?? v.kind}{v.contact ? ` · ${v.contact}` : ""}</span>
          {v.routes.length > 0 && <span className="mvchips">{v.routes.map((x) => <span key={x.id} className={`pill ${x.mode === "LAUT" ? "sea" : x.mode === "UDARA" ? "part" : ""}`}>{MODA_NAMA[x.mode]}{x.region ? ` · ${x.region}` : ""}</span>)}</span>}</span>}>
        {(() => {
          const t = tagihan.get(v.id);
          return (
            <section className="mvkotak" aria-label={`Tagihan ${v.name}`}>
              <b>Tagihan vendor</b>
              {!t ? <p className="muted" style={{ margin: 0 }}>Belum ada HPP yang diinput untuk vendor ini.</p> : (<>
                <dl className="infogrid"><div><dt>Belum lunas</dt><dd>{rp(t.belumLunas)}<small>{t.jumlahBelum} pengiriman</small></dd></div><div><dt>Sudah lunas</dt><dd>{rp(t.lunas)}<small>{t.jumlahLunas} pengiriman</small></dd></div>
                  {t.bank && <div><dt>Rekening</dt><dd>{t.bank}{t.rekening ? ` · ${t.rekening}` : ""}</dd></div>}</dl>
                <ul className="mvrute">{t.items.map((i) => (
                  <li key={i.allocId}><span><b>{i.resiNo}</b> · {i.origin} → {i.dest} · {rp(i.hpp)} · <span className={`pill ${i.paidAt ? "done" : "warn"}`}>{i.paidAt ? `Lunas ${tanggalWaktu(i.paidAt)}` : "Belum lunas"}</span>{i.paidRef ? <small> Ref {i.paidRef}</small> : null}</span>
                    {bisaBayar && !i.paidAt && (
                      <form action={tandaiLunasVendor} className="mvform"><input type="hidden" name="back" value={back} /><input type="hidden" name="alloc" value={i.allocId} /><input type="hidden" name="lunas" value="1" />
                        <input name="ref" maxLength={120} placeholder="No. referensi (boleh kosong)" aria-label="Nomor referensi transfer" /><SubmitButton className="btn green sm" steps={["Menyimpan…"]}>Tandai lunas</SubmitButton></form>)}
                  </li>))}</ul>
              </>)}
            </section>
          );
        })()}
        <dl className="infogrid">
          <div><dt>Telepon</dt><dd>{v.phone ?? "-"}</dd></div>
          <div><dt>Email</dt><dd>{v.email ?? "-"}</dd></div>
          <div><dt>Bank</dt><dd>{v.bank ? `${v.bank}${v.account ? ` · ${v.account}` : ""}` : "-"}</dd></div>
          <div><dt>Dicatat oleh cabang</dt><dd>{v.branch ?? "-"}</dd></div>
          {v.address && <div><dt>Alamat</dt><dd>{v.address}</dd></div>}
          {v.note && <div><dt>{v.status === "DITOLAK" ? "Alasan ditolak" : "Catatan"}</dt><dd>{v.note}</dd></div>}
        </dl>
        <div><h3 className="cardh">Rute layanan</h3>
          {v.routes.length === 0 ? <p className="muted">Belum ada rute. Tanpa rute, vendor boleh dipilih untuk wilayah mana pun sesuai jenisnya.</p> : (
            <ul className="mvrute">{v.routes.map((x) => (
              <li key={x.id}><span><b>{MODA_NAMA[x.mode]}</b> · asal {x.origin ?? "semua cabang"} · tujuan {x.region ?? "semua wilayah"}{x.vehicle ? ` · ${x.vehicle}` : ""}</span>
                {bisaUbah && <form action={hapusRute}><input type="hidden" name="back" value={back} /><input type="hidden" name="id" value={x.id} /><TombolKonfirmasi bahaya className="btn ghost danger-outline sm" judul="Hapus rute layanan ini?" pesan="Rute dihapus dari vendor. Resi yang sudah berjalan tidak terpengaruh." labelYa="Ya, hapus" steps={["Menghapus…"]}>Hapus</TombolKonfirmasi></form>}</li>
            ))}</ul>)}
        </div>
        {bisaUbah && (
          <form action={tambahRute} className="mvform mvkotak">
            <b>Tambah rute</b>
            <input type="hidden" name="back" value={back} /><input type="hidden" name="vendor" value={v.id} />
            <div className="rbrow">
              <div className="rbf"><label className="f">Moda</label><select name="moda" defaultValue={v.kind === "MULTI" ? "DARAT" : v.kind}>{Object.entries(MODA_NAMA).filter(([k]) => v.kind === "MULTI" || v.kind === k).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></div>
              <div className="rbf"><label className="f">Jenis armada (boleh kosong)</label><input name="armada" maxLength={60} placeholder="Mis. truk engkel, kontainer 20 kaki" /></div>
            </div>
            <div className="rbrow">
              <div className="rbf"><label className="f">Cabang asal (boleh kosong)</label><select name="asal" defaultValue=""><option value="">Semua cabang</option>{cabang.map((c) => <option key={c.id} value={c.id}>{c.city}</option>)}</select></div>
              <div className="rbf"><label className="f">Wilayah tujuan (boleh kosong)</label><select name="wilayah" defaultValue=""><option value="">Semua wilayah</option>{wilayah.map((w) => <option key={w.code} value={w.code}>{MODA_NAMA[w.mode]} · {w.label}</option>)}</select></div>
            </div>
            <SubmitButton className="btn ghost" steps={["Menyimpan rute…"]}>Tambah rute</SubmitButton>
          </form>
        )}
        {bisaUbah && <Ringkas judul="Ubah data vendor" className="mvdalam"><FormVendor v={v} back={back} /></Ringkas>}
        {tulis && !master && !bisaUbah && <p className="hint">Vendor ini dicatat MV lain. Anda hanya bisa mengubah vendor cabang Anda sendiri.</p>}
        {(v.used ?? 0) > 0 && <p className="hint">Sudah dipakai {v.used} kali di alokasi.</p>}
        {bisaUbah && (
          <div className="mvact">
            {(v.status !== "AKTIF" || !v.verified) && <form action={ubahStatusVendor}><input type="hidden" name="back" value={back} /><input type="hidden" name="id" value={v.id} /><input type="hidden" name="status" value="AKTIF" /><SubmitButton className="btn green" steps={["Memverifikasi…"]}>{v.status === "AKTIF" ? "Verifikasi" : "Aktifkan"}</SubmitButton></form>}
            {v.status === "AKTIF" && <form action={ubahStatusVendor}><input type="hidden" name="back" value={back} /><input type="hidden" name="id" value={v.id} /><input type="hidden" name="status" value="NONAKTIF" /><SubmitButton className="btn ghost" steps={["Menonaktifkan…"]}>Nonaktifkan</SubmitButton></form>}
            {v.status !== "DITOLAK" && v.status !== "AKTIF" && (
              <details className="mvtolak"><summary className="btn ghost">Tolak</summary>
                <form action={ubahStatusVendor} className="mvform"><input type="hidden" name="back" value={back} /><input type="hidden" name="id" value={v.id} /><input type="hidden" name="status" value="DITOLAK" />
                  <div className="rbf"><label className="f">Alasan penolakan</label><input name="alasan" required minLength={3} maxLength={300} /></div>
                  <SubmitButton className="btn ghost" steps={["Menolak…"]}>Tolak vendor</SubmitButton></form></details>)}
          </div>
        )}
      </Ringkas>
    );
  };
  return (
    <main className="wrap stack" style={{ paddingTop: 8 }}>
      <BackLink href="/app/mv" ke="beranda MV" />
      <div className="pghead"><div><h1>Vendor</h1><p className="muted">Mitra pengangkut darat, laut, dan udara. Vendor yang dicatat MV langsung aktif dan terverifikasi oleh MV cabangnya. MV Master hanya memantau.</p></div></div>
      <MvPesan ok={sp.ok} e={sp.e} galat={[r.error, tg.error]} />
      <section className="card" aria-label="Ringkasan tagihan vendor"><dl className="infogrid"><div><dt>Belum dibayar ke vendor</dt><dd>{rp(totalBelum)}</dd></div><div><dt>Sudah dibayar</dt><dd>{rp(totalLunas)}</dd></div></dl></section>
      <div className="fchips" role="tablist" aria-label="Status">{STATUS.map(([k, t]) => <Link key={k} href={href("/app/mv/vendor", { s: k, j })} className={`fchip ${s === k ? "on" : ""}`}>{t}</Link>)}</div>
      <div className="fchips" role="tablist" aria-label="Jenis">{JENIS.map(([k, t]) => <Link key={k} href={href("/app/mv/vendor", { s, j: k })} className={`fchip ${j === k ? "on" : ""}`}>{t}</Link>)}</div>
      {tulis && <Ringkas judul={<><Icon name="plus" size={18} /> Catat vendor baru</>} ringkas="Langsung aktif. Vendor yang diketik di alokasi juga tercatat otomatis di sini." buka={!!sp.e}><FormVendor back={back} /></Ringkas>}
      {list.length === 0 && !r.error ? (
        <div className="card kosong"><span className="kic"><Icon name="truck" size={28} /></span><b>Belum ada vendor</b><p className="muted">Tidak ada vendor yang cocok dengan saringan ini.</p></div>
      ) : <Daftar p={sp.hal} path="/app/mv/vendor" params={{ s: sp.s, j: sp.j }} kelas="mvlist" satuan="vendor" items={list.map(kartu)} />}
    </main>
  );
}

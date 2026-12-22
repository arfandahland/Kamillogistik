"use client";
import { useMemo, useRef, useState } from "react";
import SubmitButton from "./SubmitButton";
import Icon from "./Icon";
import { muatGambar } from "@/lib/imageTools";

export type ResiAntre = { resiNo: string; penerima: string; tujuan: string; koli: number; sisa: number };

/** Timbang banyak resi sekaligus: pilih resi yang datanya sama, isi berat/ukuran sekali, foto sekali. Foto otomatis melekat di tiap resi terpilih. */
export default function TimbangBanyak({ antrean, action, kubik }: { antrean: ResiAntre[]; action: (fd: FormData) => void | Promise<void>; kubik?: boolean }) {
  const [pilih, setPilih] = useState<Set<string>>(new Set());
  const [cari, setCari] = useState("");
  const [foto, setFoto] = useState(""), [err, setErr] = useState(""), [sibuk, setSibuk] = useState(false);
  const inp = useRef<HTMLInputElement>(null);
  const tampil = useMemo(() => antrean.filter((r) => !cari.trim() || `${r.resiNo} ${r.penerima} ${r.tujuan}`.toLowerCase().includes(cari.trim().toLowerCase())), [antrean, cari]);
  const koli = antrean.filter((r) => pilih.has(r.resiNo)).reduce((a, r) => a + r.sisa, 0);
  const alih = (no: string) => setPilih((p) => { const n = new Set(p); if (n.has(no)) n.delete(no); else n.add(no); return n; });
  const semua = () => setPilih((p) => { const n = new Set(p); const penuh = tampil.every((r) => n.has(r.resiNo)); tampil.forEach((r) => (penuh ? n.delete(r.resiNo) : n.add(r.resiNo))); return n; });

  async function ambil(f: File | undefined) {
    setErr(""); if (!f) return; setSibuk(true);
    try {
      const c = await muatGambar(f);
      let sisi = 1400, q = 0.8, out = "";
      for (let i = 0; i < 5; i++) {
        const sk = Math.min(1, sisi / Math.max(c.width, c.height));
        const t = document.createElement("canvas"); t.width = Math.round(c.width * sk); t.height = Math.round(c.height * sk);
        t.getContext("2d")!.drawImage(c, 0, 0, t.width, t.height);
        out = t.toDataURL("image/jpeg", q);
        if (out.length < 700_000) break;
        sisi = Math.round(sisi * 0.8); q = Math.max(0.55, q - 0.08);
      }
      if (out.length >= 780_000) throw new Error("Foto terlalu besar. Ambil ulang.");
      setFoto(out);
    } catch (e) { setErr(e instanceof Error ? e.message : "Foto tidak bisa dibaca. Coba ambil ulang."); }
    setSibuk(false);
  }

  return (
    <form action={action} className="stack" style={{ gap: 12 }}>
      <input type="hidden" name="resi" value={[...pilih].join("\n")} />
      <input type="hidden" name="foto" value={foto} />
      <section className="card stack" style={{ gap: 8 }}>
        <h2 style={{ fontSize: 16, margin: 0 }}>1. Pilih resi yang beratnya sama</h2>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <input aria-label="Cari resi" placeholder="Cari resi, penerima, atau tujuan" value={cari} onChange={(e) => setCari(e.target.value)} style={{ flex: "1 1 200px" }} />
          <button type="button" className="btn ghost" onClick={semua}>{tampil.length > 0 && tampil.every((r) => pilih.has(r.resiNo)) ? "Lepas semua" : "Pilih semua yang tampil"}</button>
        </div>
        {antrean.length === 0 ? <p className="muted" style={{ margin: 0 }}>Tidak ada resi yang menunggu ditimbang.</p> : (
          <div style={{ maxHeight: 340, overflowY: "auto", display: "grid", gap: 6 }}>
            {tampil.map((r) => (
              <label key={r.resiNo} className="kchip" style={{ justifyContent: "space-between", gap: 8 }}>
                <span><input type="checkbox" checked={pilih.has(r.resiNo)} onChange={() => alih(r.resiNo)} /> <b className="mono">{r.resiNo}</b></span>
                <small className="muted">{r.penerima} · {r.tujuan} · {r.sisa} koli</small>
              </label>
            ))}
          </div>
        )}
        <p className="hint" style={{ margin: 0 }}>Terpilih: <b>{pilih.size}</b> resi, <b>{koli}</b> koli. Semua koli yang belum ditimbang di resi itu diisi data yang sama.</p>
      </section>
      <section className="card stack" style={{ gap: 8 }}>
        <h2 style={{ fontSize: 16, margin: 0 }}>2. Isi berat dan ukuran satu kali</h2>
        <div className="rbrow">
          {!kubik && <div className="rbf"><label className="f" htmlFor="tb-berat">Berat tiap koli (kg)</label><input id="tb-berat" name="berat" inputMode="decimal" required autoComplete="off" /></div>}
          <div className="rbf"><label className="f" htmlFor="tb-l">Panjang (cm)</label><input id="tb-l" name="l" inputMode="decimal" required={!!kubik} autoComplete="off" /></div>
          <div className="rbf"><label className="f" htmlFor="tb-w">Lebar (cm)</label><input id="tb-w" name="w" inputMode="decimal" required={!!kubik} autoComplete="off" /></div>
          <div className="rbf"><label className="f" htmlFor="tb-h">Tinggi (cm)</label><input id="tb-h" name="h" inputMode="decimal" required={!!kubik} autoComplete="off" /></div>
        </div>
      </section>
      <section className="card stack" style={{ gap: 8 }}>
        <h2 style={{ fontSize: 16, margin: 0 }}>3. Foto timbangan (satu kali, otomatis ke semua resi terpilih)</h2>
        <input ref={inp} type="file" accept="image/*" capture="environment" hidden onChange={(e) => ambil(e.target.files?.[0])} />
        {foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={foto} alt="Pratinjau foto timbang" style={{ maxWidth: "100%", maxHeight: 260, objectFit: "contain", borderRadius: 8 }} />}
        {err && <div className="err" role="alert">{err}</div>}
        <div><button type="button" className="btn ghost" onClick={() => inp.current?.click()} disabled={sibuk}><Icon name="camera" size={18} /> {sibuk ? "Memproses…" : foto ? "Ambil ulang" : "Ambil foto"}</button></div>
      </section>
      <SubmitButton steps={["Menyimpan…"]} disabled={pilih.size === 0}>Simpan untuk {pilih.size} resi</SubmitButton>
    </form>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { cariLangganan, type Langganan } from "@/app/app/baru/cari-action";

/** Nama dan WhatsApp pengirim dengan saran pelanggan langganan cabang: ketuk satu saran untuk mengisi pengirim dan penerima terakhirnya. */
export default function PengirimLangganan({ nama, hp }: { nama: string; hp: string }) {
  const [n, setN] = useState(nama), [h, setH] = useState(hp), [saran, setSaran] = useState<Langganan[]>([]);
  const tunda = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (tunda.current) clearTimeout(tunda.current);
    if (n.trim().length < 2) { setSaran([]); return; }
    tunda.current = setTimeout(() => { cariLangganan(n).then(setSaran).catch(() => setSaran([])); }, 300);
    return () => { if (tunda.current) clearTimeout(tunda.current); };
  }, [n]);
  const isi = (id: string, v: string) => { const el = document.getElementById(id) as HTMLInputElement | null; if (el && v) { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); } };
  const pilih = (p: Langganan) => { setN(p.nama); setH(p.hp ?? ""); setSaran([]); if (p.penerima) isi("penerima", p.penerima); if (p.hpPenerima) isi("hp_penerima", p.hpPenerima);
    // Pelanggan tetap membawa marketing-nya: pilih otomatis, Kasir tidak perlu memilih ulang.
    if (p.marketingId) window.dispatchEvent(new CustomEvent("kamil:marketing", { detail: p.marketingId })); };
  return (
    <div className="rbrow r23">
      <div className="rbf" style={{ position: "relative" }}>
        <label className="f" htmlFor="pengirim">Nama pengirim <small className="muted">(boleh dikosongkan)</small></label>
        <input id="pengirim" name="pengirim" autoComplete="off" value={n} onChange={(e) => setN(e.target.value)} />
        {saran.length > 0 && (
          <ul className="card" role="listbox" aria-label="Pelanggan langganan" style={{ position: "absolute", zIndex: 5, left: 0, right: 0, top: "100%", margin: 0, padding: 4, listStyle: "none", maxHeight: 220, overflow: "auto" }}>
            {saran.map((p) => <li key={p.nama + p.hp}><button type="button" className="btn ghost" style={{ width: "100%", justifyContent: "space-between", textAlign: "left" }} onClick={() => pilih(p)}><span><b>{p.nama}</b><small className="muted"> · {p.hp ?? "tanpa HP"}</small></span><small className="muted">{p.resi} resi</small></button></li>)}
          </ul>
        )}
      </div>
      <div className="rbf">
        <label className="f" htmlFor="hp_pengirim">Nomor WhatsApp pengirim</label>
        <input id="hp_pengirim" name="hp_pengirim" inputMode="tel" placeholder="Contoh: 0812 3456 7890" required autoComplete="tel" value={h} onChange={(e) => setH(e.target.value)} />
      </div>
    </div>
  );
}

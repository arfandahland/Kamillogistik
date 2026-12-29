"use client";
import { useState } from "react";
import Link from "next/link";
import BottomSheet from "./ui/BottomSheet";
import SubmitButton from "./SubmitButton";

type Cand = { id: string; resiNo: string; receiver: string; items: number; kg: number; koliTotal?: number };

/** Satu resi siap muat: ketuk kartu untuk melihat ringkasan di balon, lalu Tambah ke manifest tanpa pindai. */
export default function ResiTambahBaris({ c, manifestId, aksi }: { c: Cand; manifestId: string; aksi: (fd: FormData) => void | Promise<void> }) {
  const [buka, setBuka] = useState(false);
  const sebagian = !!c.koliTotal && c.items < c.koliTotal;
  const kg = Number(c.kg) > 0 ? `${Number(c.kg).toLocaleString("id-ID")} kg` : "berat belum dicatat";
  return (
    <div className="barisbalon" style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <button type="button" className="isi" onClick={() => setBuka(true)} aria-haspopup="dialog" style={{ textAlign: "left", background: "none", border: 0, color: "inherit", padding: 0, minWidth: 0, flex: 1 }}>
        <b className="mono" style={{ fontSize: 13, wordBreak: "break-all" }}>{c.resiNo}</b><br />
        <small className="muted">{c.receiver} · {sebagian ? `sisa ${c.items} dari ${c.koliTotal} koli` : `${c.items} barang · ${kg}`}</small>
      </button>
      <form action={aksi}><input type="hidden" name="id" value={manifestId} /><input type="hidden" name="kode" value={c.resiNo} /><button className="btn sm">Tambah</button></form>
      <BottomSheet open={buka} onClose={() => setBuka(false)} judul={`Resi ${c.resiNo}`}>
        <dl className="ringkas-dl">
          <div><dt>Penerima</dt><dd>{c.receiver}</dd></div>
          <div><dt>Jumlah barang</dt><dd>{c.items}</dd></div>
          <div><dt>{sebagian ? "Berat seluruh resi" : "Berat"}</dt><dd>{kg}</dd></div>
        </dl>
        <form action={aksi} style={{ display: "grid", gap: 8, marginTop: 12 }}>
          <input type="hidden" name="id" value={manifestId} /><input type="hidden" name="kode" value={c.resiNo} />
          {c.items > 1 && <div className="rbf"><label className="f" htmlFor={`jml-${c.id}`}>Muat berapa koli? (maksimal {c.items}; kurangi bila tidak muat semua)</label>
            <input id={`jml-${c.id}`} name="jumlah" type="number" inputMode="numeric" min={1} max={c.items} defaultValue={c.items} /></div>}
          <SubmitButton steps={["Menambahkan ke manifest…"]}>Tambahkan ke manifest</SubmitButton>
          <Link className="btn ghost" href={`/app/resi/${c.id}`}>Lihat resi lengkap</Link>
        </form>
      </BottomSheet>
    </div>
  );
}

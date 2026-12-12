import Link from "next/link";
import Icon from "./Icon";

export type Tertunda = { href: string; t: string; n: number; ket?: string };

/** Strip "Perlu diselesaikan": semua tugas yang masih menunggu di akun ini, tiap baris membawa ke menunya. Tidak tampil bila kosong. */
export default function PerluSelesai({ items }: { items: Tertunda[] }) {
  const ada = items.filter((i) => Number(i.n) > 0);
  if (!ada.length) return null;
  const total = ada.reduce((a, i) => a + Number(i.n), 0);
  return (
    <div className="wrap perlusel" style={{ paddingBottom: 0 }}>
      <details className="card perlu-kartu" open={ada.length <= 2}>
        <summary><span className="perlu-ik"><Icon name="alert" size={18} /></span><span className="perlu-jd"><b>Perlu diselesaikan</b><small>{ada.length} menu menunggu · {total} tugas</small></span></summary>
        <ul className="perlu-daftar">
          {ada.map((i) => (
            <li key={i.href + i.t}><Link href={i.href}><span className="perlu-n">{i.n}</span><span className="perlu-t"><b>{i.t}</b>{i.ket && <small>{i.ket}</small>}</span><Icon name="arrow" size={16} /></Link></li>
          ))}
        </ul>
      </details>
    </div>
  );
}

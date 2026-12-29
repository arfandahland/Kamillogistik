import Link from "next/link";
import { tandaiKabarDibaca } from "@/app/app/tugas-saya/actions";

export type Kabar = { id: number; judul: string; isi: string; href: string; waktu: string; dibaca: boolean };
const jam = (t: string) => new Date(t).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Makassar" });

/** Kotak notifikasi: 50 kabar terbaru untuk petugas yang sedang masuk. */
export default function KabarMasuk({ belum, daftar }: { belum: number; daftar: Kabar[] }) {
  return (
    <section className="stack" aria-labelledby="kabar-judul">
      <div className="pghead">
        <h2 id="kabar-judul" style={{ margin: 0 }}>Notifikasi{belum > 0 ? ` (${belum} baru)` : ""}</h2>
        {belum > 0 && <form action={tandaiKabarDibaca}><button className="btn ghost sm">Tandai sudah dibaca</button></form>}
      </div>
      {daftar.length === 0 && <p className="muted" style={{ margin: 0 }}>Belum ada notifikasi.</p>}
      {daftar.map((k) => (
        <Link key={k.id} href={k.href} className={`card resi lift ${k.dibaca ? "" : "flag"}`}>
          <span className="meta"><b>{k.judul}</b><small>{k.isi}</small><small className="muted">{jam(k.waktu)} WITA{k.dibaca ? "" : " · baru"}</small></span>
        </Link>
      ))}
    </section>
  );
}

import Link from "next/link";
import Icon from "@/components/Icon";
import { JENIS_MUATAN, RUTE_UNGGULAN, type RuteUnggulan } from "@/lib/ruteUnggulan";

export function JenisMuatan({ r }: { r: RuteUnggulan }) {
  return (
    <section className="card" aria-labelledby="muatan">
      <h2 id="muatan">Pilihan pengiriman {r.asal} ke {r.tujuan}</h2>
      <ul className="ketlist">{JENIS_MUATAN.map((j) => <li key={j.t}><b>{j.t}.</b> {j.d}</li>)}</ul>
      <p className="hint">{r.jemput}</p>
    </section>
  );
}

/** Tautan antar halaman rute prioritas. `kecuali` = halaman yang sedang dibuka. */
export function RutePrioritas({ kecuali, judul = "Rute Populer Lainnya" }: { kecuali?: string; judul?: string }) {
  return (
    <section aria-labelledby="prioritas">
      <h2 id="prioritas" className="sech">{judul}</h2>
      <div className="stack">
        {RUTE_UNGGULAN.filter((r) => r.slug !== kecuali).map((r) => (
          <Link key={r.slug} href={`/${r.slug}`} className="card lift routecard">
            <div><b>{r.slug.startsWith("kargo") ? "Kargo" : "Ekspedisi"} {r.asal} {r.tujuan}</b><small>Layanan, muatan, dan cara pesan</small></div>
            <Icon name="arrow" size={20} />
          </Link>
        ))}
      </div>
    </section>
  );
}

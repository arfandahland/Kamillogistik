import Link from "next/link";
import Icon from "./Icon";

export type StatItem = { ikon: string; n: number | string; label: string; sub?: string; href?: string; warm?: boolean };

/** Kartu angka di atas beranda peran (maksimal 6). Angka 0 tidak memakan satu kartu: diringkas jadi satu baris di bawah. */
export default function StatRow({ items }: { items: StatItem[] }) {
  const semua = items.slice(0, 6);
  const isiAngka = semua.filter((s) => String(s.n) !== "0");
  const nol = semua.filter((s) => String(s.n) === "0");
  return (
    <>
      {isiAngka.length > 0 && (
        <div className={`stats dash${isiAngka.length === 6 ? " enam" : isiAngka.length === 3 ? " tiga" : isiAngka.length === 2 ? " dua" : ""}`} role="list">
          {isiAngka.map((s) => {
            const isi = (<><span className="si"><Icon name={s.ikon} size={22} /></span><b className={String(s.n).length > 8 ? "panjang" : undefined}>{s.n}</b><span className="sl">{s.label}</span>{s.sub && <small className="ssub">{s.sub}</small>}</>);
            const cls = `stat ${s.warm ? "warm" : ""}`;
            return s.href ? <Link key={s.label} href={s.href} className={`${cls} link`} role="listitem">{isi}</Link> : <div key={s.label} className={cls} role="listitem">{isi}</div>;
          })}
        </div>
      )}
      {nol.length > 0 && (
        <div className="statnol" role="list" aria-label="Angka yang masih nol">
          <span className="statnol-j">Masih 0</span>
          {nol.map((s) => s.href
            ? <Link key={s.label} href={s.href} role="listitem"><Icon name={s.ikon} size={16} /> {s.label}</Link>
            : <span key={s.label} role="listitem"><Icon name={s.ikon} size={16} /> {s.label}</span>)}
        </div>
      )}
    </>
  );
}

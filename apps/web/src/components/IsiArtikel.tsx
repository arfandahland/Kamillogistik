import Link from "next/link";
import type { ReactNode } from "react";

/** Teks biasa menjadi HTML tanpa pernah menyisipkan HTML mentah. Tautan hanya ke halaman sendiri atau https. */
function baris(s: string): ReactNode[] {
  return s.split(/(\[[^\]]+\]\((?:\/(?!\/)|https:\/\/)[^)\s]*\))/g).map((p, i) => {
    const m = p.match(/^\[([^\]]+)\]\((.+)\)$/);
    if (!m) return p;
    return m[2]!.startsWith("/") ? <Link key={i} href={m[2]!}>{m[1]}</Link> : <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer nofollow">{m[1]}</a>;
  });
}

export default function IsiArtikel({ isi }: { isi: string }) {
  const blok = isi.replace(/^(## .*)$/gm, "\n$1\n").trim().split(/\n{2,}/);
  return <>{blok.map((b, i) => {
    if (b.startsWith("## ")) return <h2 key={i}>{b.slice(3)}</h2>;
    const l = b.split("\n");
    if (l.every((x) => x.startsWith("- "))) return <ul key={i}>{l.map((x, j) => <li key={j}>{baris(x.slice(2))}</li>)}</ul>;
    if (l.every((x) => /^\d+\. /.test(x))) return <ol key={i}>{l.map((x, j) => <li key={j}>{baris(x.replace(/^\d+\. /, ""))}</li>)}</ol>;
    return <p key={i} style={{ whiteSpace: "pre-line" }}>{baris(b)}</p>;
  })}</>;
}

import Link from "next/link";
import Icon from "../Icon";

/** Keadaan kosong seragam: ikon sederhana, kalimat ramah, dan satu tombol tindakan yang relevan. */
export default function Kosong({ ikon = "box", judul, teks, aksi }: { ikon?: string; judul: string; teks?: string; aksi?: { href: string; label: string } }) {
  return (
    <div className="kosong kosong2" role="status">
      <span className="kosong-ico" aria-hidden="true"><Icon name={ikon} size={28} /></span>
      <b>{judul}</b>
      {teks && <p className="muted">{teks}</p>}
      {aksi && <Link href={aksi.href} className="btn green sm">{aksi.label}</Link>}
    </div>
  );
}

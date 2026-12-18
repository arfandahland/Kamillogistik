import Link from "next/link";
import { MANIFEST_STATUS_LABEL } from "@kamil/core";
import Icon from "@/components/Icon";
import MenuAksi from "@/components/ui/MenuAksi";
import { tanggal } from "@/lib/brand";

export type ManifestRow = { id: string; code: string; status: string; mode: string; origin: string; dest: string; carrier: string | null; container: string | null; eta: string | null; resi: number; items: number; openCase?: boolean };

/** Kartu ringkas satu manifest: dipakai tab Ops dan Log Kasir. */
export default function ManifestBaris({ m }: { m: ManifestRow }) {
  return (
    <div className="barisbalon"><Link href={`/app/manifest/${m.id}`} className="card mrow lift isi">
      <Icon name={m.mode === "UDARA" ? "plane" : m.mode === "DARAT" ? "truck" : "ship"} size={22} />
      <span className="mk"><b>{m.code}</b><small>{[m.carrier, m.container].filter(Boolean).join(" · ") || "Pengangkut belum diisi"}</small></span>
      <span className="mr"><span>{m.origin} → {m.dest}</span><small>{m.resi} resi · {m.items} barang{m.eta ? ` · ETA ${tanggal(m.eta)}` : ""}{m.openCase ? " · ada selisih" : ""}</small></span>
      <span className="ms"><span className={`pill ${m.status === "UNLOADED" ? "done" : ""}`}>{MANIFEST_STATUS_LABEL[m.status] ?? m.status}</span></span>
    </Link>
    <MenuAksi judul={`Manifest ${m.code}`} label={`Aksi untuk manifest ${m.code}`}
      ringkas={[["Rute", `${m.origin} → ${m.dest}`], ["Status", MANIFEST_STATUS_LABEL[m.status] ?? m.status], ["Isi", `${m.resi} resi · ${m.items} barang`], ["Pengangkut", [m.carrier, m.container].filter(Boolean).join(" · ") || "Belum diisi"]]}
      aksi={[
        { t: "Lihat detail", d: "Isi, muatan, dan riwayat manifest", ikon: "eye", href: `/app/manifest/${m.id}` },
        { t: "Ubah, segel, atau hapus", d: "Dilakukan di halaman manifest dengan konfirmasi", ikon: "sliders", href: `/app/manifest/${m.id}` },
      ]} />
    </div>
  );
}

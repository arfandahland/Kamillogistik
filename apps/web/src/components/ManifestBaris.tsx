import Link from "next/link";
import { MANIFEST_STATUS_LABEL } from "@kamil/core";
import Icon from "@/components/Icon";
import { tanggal } from "@/lib/brand";

export type ManifestRow = { id: string; code: string; status: string; mode: string; origin: string; dest: string; carrier: string | null; container: string | null; eta: string | null; resi: number; items: number; openCase?: boolean };

/** Kartu ringkas satu manifest: dipakai tab Ops dan Log Kasir. */
export default function ManifestBaris({ m }: { m: ManifestRow }) {
  return (
    <Link href={`/app/manifest/${m.id}`} className="card mrow lift">
      <Icon name={m.mode === "UDARA" ? "plane" : m.mode === "DARAT" ? "truck" : "ship"} size={22} />
      <span className="mk"><b>{m.code}</b><small>{[m.carrier, m.container].filter(Boolean).join(" · ") || "Pengangkut belum diisi"}</small></span>
      <span className="mr"><span>{m.origin} → {m.dest}</span><small>{m.resi} resi · {m.items} barang{m.eta ? ` · ETA ${tanggal(m.eta)}` : ""}{m.openCase ? " · ada selisih" : ""}</small></span>
      <span className="ms"><span className={`pill ${m.status === "UNLOADED" ? "done" : ""}`}>{MANIFEST_STATUS_LABEL[m.status] ?? m.status}</span></span>
    </Link>
  );
}

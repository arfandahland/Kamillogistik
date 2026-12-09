import StatusPill from "./StatusPill";

/** Badge arah resi di hub: LOKAL (kota tujuan = kota hub ini, cyan) atau TRANSIT (diteruskan ke cabang lain, kuning). */
export default function ArahBadge({ arah, kota, namaTujuan }: { arah: "LOKAL" | "TRANSIT"; kota?: string | null; namaTujuan?: string | null }) {
  if (arah === "LOKAL") return <StatusPill nada="go">{kota ? `LOKAL ${kota.toUpperCase()}` : "LOKAL"}</StatusPill>;
  return <StatusPill nada="wait">{namaTujuan ? `TRANSIT ${namaTujuan.toUpperCase()}` : "TRANSIT CABANG"}</StatusPill>;
}

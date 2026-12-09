import StatusPill from "./StatusPill";

/** Badge arah resi di Hub Makassar: tujuan Makassar = LOKAL MAKASSAR (cyan), tujuan cabang lain = TRANSIT CABANG (kuning). */
export function arahDariTujuan(kodeTujuan: string | null | undefined, kodeHub = "MKS"): "lokal" | "transit" {
  return (kodeTujuan ?? "").toUpperCase() === kodeHub ? "lokal" : "transit";
}

export default function ArahBadge({ kodeTujuan, namaTujuan, kodeHub = "MKS" }: { kodeTujuan: string | null | undefined; namaTujuan?: string | null; kodeHub?: string }) {
  const arah = arahDariTujuan(kodeTujuan, kodeHub);
  if (arah === "lokal") return <StatusPill nada="go">LOKAL MAKASSAR</StatusPill>;
  return <StatusPill nada="wait">{namaTujuan ? `TRANSIT ${namaTujuan.toUpperCase()}` : "TRANSIT CABANG"}</StatusPill>;
}

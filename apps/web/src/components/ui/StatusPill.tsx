/** Pill status semantik: ok = selesai/lunas, go = dalam perjalanan, wait = tiba/menunggu, bad = tertahan/belum lunas. */
export type NadaStatus = "ok" | "go" | "wait" | "bad";
export default function StatusPill({ nada, children }: { nada: NadaStatus; children: React.ReactNode }) {
  return <span className={`ui-pill ${nada}`}>{children}</span>;
}

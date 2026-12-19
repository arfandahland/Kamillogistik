/** Kotak info permanen dengan garis aksen kiri. nada: info (biru), ok (teal), warn (amber), bad (merah). */
export default function Callout({ nada = "info", judul, children }: { nada?: "info" | "ok" | "warn" | "bad"; judul?: string; children: React.ReactNode }) {
  return <aside className={`callout ${nada}`} role={nada === "bad" ? "alert" : "note"}>{judul && <b>{judul}</b>}<div>{children}</div></aside>;
}

import Link from "next/link";
import Icon from "../Icon";

/** Satu baris peringatan/tindakan (oranye = perlu ditindak, aqua = info). Tautan bila diberi href. */
export default function ActionAlertBanner({ judul, keterangan, href, info = false }: { judul: string; keterangan?: string; href?: string; info?: boolean }) {
  const isi = (<><Icon name={info ? "check" : "clock"} size={20} /><span style={{ flex: 1, minWidth: 0 }}><b>{judul}</b>{keterangan && <small>{keterangan}</small>}</span></>);
  const cls = `ui-alert${info ? " info" : ""}`;
  return href ? <Link href={href} className={cls}>{isi}</Link> : <div className={cls} role="status">{isi}</div>;
}

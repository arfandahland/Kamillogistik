import { redirect } from "next/navigation";

/** Pesanan jemput dari website sudah ditiadakan (10 Des 2026). Resi dicatat Kasir setelah barang ada. */
export default function Jemput() {
  redirect("/app");
}

import { redirect } from "next/navigation";

/** Layanan pesan jemput online sudah ditiadakan (10 Des 2026): resi kini dicatat Kasir setelah barang ada. */
export default function Jemput() {
  redirect("/kontak");
}

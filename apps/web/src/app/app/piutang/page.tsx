import { redirect } from "next/navigation";

/** Umur piutang kini satu halaman dengan Tagihan. */
export default function Piutang() { redirect("/app/tagihan?v=umur"); }

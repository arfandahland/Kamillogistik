import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";

/** Tugas driver kini satu pintu di Beranda (/app). Alamat lama diarahkan ke sana. */
export default async function TugasKurir() {
  await requireRole(["DRIVER"]);
  redirect("/app");
}

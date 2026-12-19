"use client";
import { useRouter } from "next/navigation";
import BottomSheet from "./ui/BottomSheet";

/** Balon timbang: terbuka otomatis setelah barcode dipindai, berisi form berat dan ukuran. Ditutup kembali ke layar pindai. */
export default function TimbangBalon({ judul, children }: { judul: string; children: React.ReactNode }) {
  const r = useRouter();
  return <BottomSheet open onClose={() => r.push("/app/timbang")} judul={judul}>{children}</BottomSheet>;
}

"use client";
import { useState } from "react";
import BottomSheet from "./ui/BottomSheet";
import SubmitButton from "./SubmitButton";

/** Penugasan driver untuk satu manifest atau jemputan lewat lembar bawah: pilih driver lalu simpan. */
export default function TugasDriverSheet({ id, kode, driverId, drivers, aksi, satuan = "resi" }: { id: string; kode: string; driverId: string | null; drivers: { id: string; nama: string; resi: number }[]; aksi: (fd: FormData) => void | Promise<void>; satuan?: string }) {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button type="button" className={`btn block ${driverId ? "ghost" : "green"}`} onClick={() => setBuka(true)}>{driverId ? "Alihkan Driver" : "Tugaskan Driver"}</button>
      <BottomSheet open={buka} onClose={() => setBuka(false)} judul={`Tugaskan ${kode}`}>
        <form action={aksi} className="tgsform">
          <input type="hidden" name="id" value={id} />
          <label className="tgslabel"><span>Pilih Driver</span>
            <select name="driver" defaultValue={driverId ?? ""} aria-label={`Driver untuk ${kode}`}>
              <option value="">Tanpa Driver</option>
              {drivers.map((d) => <option key={d.id} value={d.id}>{d.nama} ({d.resi} {satuan})</option>)}
            </select>
          </label>
          <SubmitButton className="btn green block" steps={["Menyimpan…"]}>Simpan penugasan</SubmitButton>
        </form>
      </BottomSheet>
    </>
  );
}

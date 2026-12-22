"use client";
import { useState } from "react";

export type JadwalOpsi = { id: string; label: string };

/** Pilih jadwal kapal. Bila jadwal dipilih, nama kapal, berangkat, dan tiba otomatis mengikuti jadwal, jadi kolomnya disembunyikan (tidak perlu isi dua kali). */
export default function JadwalPengangkut({ jadwal }: { jadwal: JadwalOpsi[] }) {
  const [j, setJ] = useState("");
  return (
    <>
      {jadwal.length > 0 && (
        <div className="rbf">
          <label className="f" htmlFor="jadwal">Jadwal kapal (jalur laut, boleh kosong)</label>
          <select id="jadwal" name="jadwal" value={j} onChange={(e) => setJ(e.target.value)}>
            <option value="">Tanpa jadwal kapal</option>
            {jadwal.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select>
          <p className="hint">Pilih jadwal yang tujuannya sama. Nama kapal, jam berangkat, dan perkiraan tiba otomatis mengikuti jadwal dan tampil ke pelanggan saat cek resi. Jangan diisi lagi.</p>
        </div>
      )}
      <div className="rbf">
        <label className="f" htmlFor="kontainer">Nomor kontainer / AWB / plat truk (boleh kosong dulu)</label>
        <input id="kontainer" name="kontainer" autoComplete="off" placeholder="Contoh: MSKU1234567" />
      </div>
      {j ? <p className="hint" role="status">Kapal, berangkat, dan tiba diambil dari jadwal yang dipilih.</p> : (
        <>
          <div className="rbf">
            <label className="f" htmlFor="pengangkut">Nama kapal / nomor penerbangan (boleh kosong dulu)</label>
            <input id="pengangkut" name="pengangkut" autoComplete="off" placeholder="Contoh: KM Sinar Laut" />
          </div>
          <div className="rbrow satu">
            <div className="rbf"><label className="f" htmlFor="berangkat">Perkiraan berangkat (boleh kosong, diisi saat berangkat)</label><input id="berangkat" name="berangkat" type="datetime-local" /></div>
            <div className="rbf"><label className="f" htmlFor="tiba">Perkiraan tiba (boleh kosong, dihitung otomatis)</label><input id="tiba" name="tiba" type="datetime-local" /></div>
          </div>
        </>
      )}
    </>
  );
}

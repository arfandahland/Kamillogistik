"use client";
/** Tombol "Pilih semua / Kosongkan" untuk kotak centang bernama `ids` di dalam formulir yang sama. */
export default function PilihSemua() {
  return (
    <button type="button" className="btn ghost" onClick={(e) => {
      const f = e.currentTarget.closest("form"); if (!f) return;
      const k = Array.from(f.querySelectorAll<HTMLInputElement>('input[name="ids"]'));
      const semua = k.every((c) => c.checked); k.forEach((c) => { c.checked = !semua; });
    }}>Pilih semua / kosongkan</button>
  );
}

/**
 * Menambal bug React bawaan Next 15.5 yang memicu galat #418 (HTML) secara acak saat halaman dibuka penuh: elemen HTML
 * yang tertunda menunggu data server diulang tanpa mengembalikan posisi hidrasi. Isi tambalan sama dengan perbaikan
 * resmi di React 19.3 (ikut di Next 16). Hapus berkas ini setelah Next dinaikkan ke versi yang sudah memuatnya.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

/** Ubah angka ini bila isi tambalan berubah, supaya cache webpack (juga di Vercel) tidak memakai hasil lama. */
export const VERSI_TAMBALAN = "react-hidrasi-1";

const CARI = /(\n {4}case 5:\n {6}resetHooksOnUnwind\((\w+)\);\n)( {4}default:\n {6}unwindInterruptedWork)/;
const SISIP = (f) => `      var fiber = ${f};
      fiber === hydrationParentFiber &&
        (isHydrating
          ? (popToNextHostParent(fiber),
            5 === fiber.tag && null != fiber.stateNode && (nextHydratableInstance = fiber.stateNode))
          : (popToNextHostParent(fiber), (isHydrating = !0)));
`;

export function tambalReact() {
  const dasar = path.dirname(createRequire(import.meta.url).resolve("next/package.json"));
  for (const paket of ["react-dom", "react-dom-experimental"]) {
    for (const nama of ["react-dom-client.production.js", "react-dom-profiling.profiling.js"]) {
      const berkas = path.join(dasar, "dist/compiled", paket, "cjs", nama);
      const isi = fs.readFileSync(berkas, "utf8");
      if (isi.includes("nextHydratableInstance = fiber.stateNode")) continue; // sudah diperbaiki
      if (!CARI.test(isi)) throw new Error(`tambal-react: pola tidak ditemukan di ${berkas}. Periksa apakah tambalan masih diperlukan.`);
      fs.writeFileSync(berkas, isi.replace(CARI, (_, awal, f, akhir) => awal + SISIP(f) + akhir));
    }
  }
}

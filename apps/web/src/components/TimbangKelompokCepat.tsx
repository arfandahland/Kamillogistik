import { timbangBarang } from "@/app/app/timbang/actions";

export type KelompokTercatat = { berat: number; l: number | null; wd: number | null; h: number | null; jumlah: number };
const fmt = (n: number) => Number(n).toLocaleString("id-ID", { maximumFractionDigits: 2 });

/** Jalan pintas timbang: tiap kelompok (berat dan ukuran sama) yang sudah tercatat di resi ini jadi satu kartu. Satu tombol menyamakan barang berikutnya tanpa mengetik ulang. */
export default function TimbangKelompokCepat({ kode, kelompok, sisa, kubik }: { kode: string; kelompok: KelompokTercatat[]; sisa: number; kubik: boolean }) {
  if (sisa < 1 || kelompok.length === 0) return null;
  const jumlahPilihan = [1, 5, 10, 20, 30, 40, 50].filter((n) => n < sisa);
  return (
    <section className="card kcepat" aria-label="Kelompok cepat">
      <h2 className="cardh">Kelompok cepat <small className="muted">· sisa {sisa} barang</small></h2>
      <p className="hint" style={{ margin: 0 }}>Barang berikutnya sama dengan salah satu kelompok di bawah? Tekan satu tombol, tidak perlu mengetik berat dan ukuran lagi.</p>
      <div className="kcgrid">
        {kelompok.map((g, i) => {
          const ukuran = g.l && g.wd && g.h ? `${fmt(g.l)} × ${fmt(g.wd)} × ${fmt(g.h)} cm` : "tanpa ukuran";
          return (
            <form key={i} action={timbangBarang} className="kcitem" data-noresp>
              <input type="hidden" name="kode" value={kode} />
              <input type="hidden" name="berat" value={kubik ? "" : String(g.berat)} />
              <input type="hidden" name="l" value={g.l ?? ""} /><input type="hidden" name="w" value={g.wd ?? ""} /><input type="hidden" name="h" value={g.h ?? ""} />
              <div className="kchead"><b>{kubik ? ukuran : `${fmt(g.berat)} kg`}</b><small>{kubik ? "" : `${ukuran} · `}sudah {g.jumlah} barang</small></div>
              <div className="kcbtn">
                {jumlahPilihan.map((n) => <button key={n} type="submit" name="jumlah" value={n} className="btn ghost">+{n}</button>)}
                <button type="submit" name="jumlah" value={sisa} className="btn">Semua sisa ({sisa})</button>
              </div>
            </form>
          );
        })}
      </div>
    </section>
  );
}

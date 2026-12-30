import { staffRpc } from "@/lib/supabase/server";
import { tanggalWaktu } from "@/lib/brand";
import SubmitButton from "./SubmitButton";
import FotoDokumen from "./FotoDokumen";
import { ajukanKoreksiKoli, putuskanKoreksiKoli } from "@/app/app/revisi/actions";

type Ajuan = { id: string; dari: number; ke: number; alasan: string; status: "MENUNGGU" | "MENUNGGU_FINANCE" | "DISETUJUI" | "DITOLAK"; catatan: string | null; oleh: string | null; at: string; pemeriksa: string | null; pemutus: string | null; dihapus: string[] };
type Info = { koli: number; bolehAjukan: boolean; bolehPutus: boolean; daftar: Ajuan[] };
const STATUS = { MENUNGGU: ["Menunggu Kepala Gudang tujuan", "warn"], MENUNGGU_FINANCE: ["Menunggu Finance", "warn"], DISETUJUI: ["Disetujui", "done"], DITOLAK: ["Ditolak", "late"] } as const;

/** Koreksi jumlah koli yang salah input setelah barang masuk manifest atau berlayar: diajukan Kasir, disetujui orang lain. */
export default async function KoreksiKoliPanel({ id }: { id: string }) {
  const info = (await staffRpc<Info | null>("koli_koreksi_info", { p_id: id })).data;
  if (!info || (!info.bolehAjukan && info.daftar.length === 0)) return null;
  const menunggu = info.daftar.find((a) => a.status === "MENUNGGU" || a.status === "MENUNGGU_FINANCE");
  return (
    <>
      {info.bolehAjukan && (
        <details className="card revisi" id="koreksi-koli">
          <summary><b>Ajukan koreksi jumlah koli</b> <span className="muted">(salah input, barang sudah dimuat atau berlayar)</span></summary>
          <form action={ajukanKoreksiKoli} className="stack" style={{ marginTop: 10 }}>
            <input type="hidden" name="id" value={id} />
            <p className="hint" style={{ margin: 0 }}>Sekarang tercatat <b>{info.koli} koli</b>. Kepala Gudang tujuan akan menghitung fisiknya sebelum menyetujui. Harga dan berat total tidak berubah.</p>
            <label className="f" htmlFor="kk-j">Jumlah koli yang benar</label><input id="kk-j" name="jumlah" type="number" inputMode="numeric" min={1} max={1000} required />
            <label className="f" htmlFor="kk-a">Alasan (wajib)</label><input id="kk-a" name="alasan_koreksi" required minLength={10} maxLength={200} autoComplete="off" placeholder="Contoh: salah ketik, surat jalan tertulis 480" />
            <FotoDokumen bolehUnggah wajib label="Foto bukti (surat jalan atau tumpukan barang)" />
            <SubmitButton steps={["Mengunggah foto…", "Mengirim pengajuan…"]}>Kirim pengajuan</SubmitButton>
          </form>
        </details>
      )}
      {info.daftar.length > 0 && (
        <div className={`card ${menunggu ? "banner" : ""}`}>
          <h2 style={{ marginTop: 0 }}>Koreksi jumlah koli</h2>
          <ul className="rows">{info.daftar.map((a) => (
            <li key={a.id}><span>
              <b>{a.dari} → {a.ke} koli</b> <span className={`pill ${STATUS[a.status][1]}`} style={{ alignSelf: "flex-start", justifySelf: "start", width: "fit-content" }}>{STATUS[a.status][0]}</span>
              <small>Alasan: {a.alasan}</small>
              <small>Diajukan {a.oleh ?? "Kasir"} · {tanggalWaktu(a.at)}{a.pemeriksa ? ` · dihitung ${a.pemeriksa}` : ""}{a.pemutus ? ` · diputus ${a.pemutus}` : ""}</small>
              {a.catatan && <small>Catatan: {a.catatan}</small>}
              {a.dihapus.length > 0 && <small>Koli dihapus: {a.dihapus.length > 6 ? `${a.dihapus.length} koli (${a.dihapus[0]} dan seterusnya)` : a.dihapus.join(", ")}</small>}
              <small><a href={`/app/foto-koreksi/${a.id}`} target="_blank" rel="noreferrer">Lihat foto bukti</a></small>
            </span></li>))}</ul>
          {info.bolehPutus && menunggu && (
            <form action={putuskanKoreksiKoli} className="stack" style={{ marginTop: 10 }}>
              {/* Jangan beri nama "id": lihat catatan yang sama di halaman manifest. */}
              <input type="hidden" name="rid" value={id} /><input type="hidden" name="kid" value={menunggu.id} />
              <p style={{ margin: 0 }}><b>{menunggu.status === "MENUNGGU" ? `Hitung barang fisiknya. Benarkah ${menunggu.ke} koli?` : `Resi sudah dibayar. Setujui koreksi menjadi ${menunggu.ke} koli?`}</b></p>
              <label className="f" htmlFor="kk-c">Catatan (wajib)</label><input id="kk-c" name="catatan" required minLength={3} maxLength={300} autoComplete="off" placeholder={menunggu.status === "MENUNGGU" ? "Contoh: dihitung fisik 480 koli" : "Contoh: tagihan per kg, tidak berubah"} />
              <div className="resiact"><SubmitButton name="putusan" value="setuju" steps={["Memeriksa…", "Menyimpan keputusan…"]}>Setujui</SubmitButton><button name="putusan" value="tolak" className="btn ghost">Tolak</button></div>
            </form>
          )}
        </div>
      )}
    </>
  );
}

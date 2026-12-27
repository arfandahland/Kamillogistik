import { staffRpc } from "@/lib/supabase/server";
import FotoBarang from "./FotoBarang";
import SubmitButton from "./SubmitButton";
import TombolKonfirmasi from "@/components/ui/Konfirmasi";
import { hapusFotoBarang, tampilFotoBarang } from "@/app/app/foto-barang/actions";

type Foto = { id: string; koli: string | null; catatan: string | null; at: string; oleh: string | null; milikSaya: boolean; publik?: boolean; bersama?: boolean };
const PENGUNGGAH = ["HUB_MANAGER", "WAREHOUSE", "MITRA_POS", "DEPO", "SUPER_ADMIN"];
const jam = (s: string) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Makassar" }).format(new Date(s));

/** Foto barang dari gudang (opsional): membantu Kasir dan semua petugas mengenali barang yang dikirim. */
export default async function FotoBarangKartu({ resi, role, kembali, selesai = false, catatanAwal, judul = "Foto barang" }: { resi: string; role: string; kembali: string; selesai?: boolean; catatanAwal?: string; judul?: string }) {
  const r = await staffRpc<Foto[]>("foto_barang_list", { p_shipment: resi });
  const daftar = r.data ?? [];
  const bisaTambah = PENGUNGGAH.includes(role) && !selesai;
  const bisaTandai = PENGUNGGAH.includes(role);
  if (!bisaTambah && daftar.length === 0) return null;
  return (
    <section className="card stack" id="foto-barang" style={{ gap: 10 }}>
      <h2 className="cardh" style={{ margin: 0 }}>{judul} {daftar.length > 0 && <span className="pill">{daftar.length}</span>}</h2>
      {daftar.length === 0 && <p className="hint" style={{ margin: 0 }}>Belum ada foto. Foto barang saat ditimbang dan diukur (opsional) supaya Kasir dan petugas lain mudah mengenali barangnya.</p>}
      {daftar.length > 0 && bisaTandai && <p className="hint" style={{ margin: 0 }}>Pelanggan hanya melihat foto yang Anda tandai (paling banyak 4). Jangan tandai foto yang memperlihatkan nomor rangka, pelat nomor, atau wajah orang. Untuk kendaraan: depan, belakang, samping, dan bagian cacat.</p>}
      {daftar.length > 0 && (
        <div className="fotobarang">
          {daftar.map((f) => (
            <figure key={f.id}>
              <a href={`/app/foto-barang/${f.id}`} target="_blank" rel="noopener">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/app/foto-barang/${f.id}`} alt={f.catatan ? `Foto barang: ${f.catatan}` : "Foto barang"} loading="lazy" /></a>
              <figcaption>{f.catatan ? <b>{f.catatan}</b> : null}{f.catatan ? <br /> : null}{f.oleh ?? "Petugas"} · {jam(f.at)}</figcaption>
              {f.publik && <span className="pill done">Tampil</span>}
              {bisaTandai && !f.bersama && (
                <form action={tampilFotoBarang}><input type="hidden" name="id" value={f.id} /><input type="hidden" name="resi" value={resi} /><input type="hidden" name="kembali" value={kembali} /><input type="hidden" name="tampil" value={f.publik ? "" : "1"} />
                  {f.publik ? <SubmitButton className="btn ghost sm" steps={["Menyembunyikan…"]}>Sembunyikan</SubmitButton>
                    : <TombolKonfirmasi className="btn ghost sm" judul="Tampilkan ke pelanggan?" pesan="Siapa pun yang tahu nomor resi bisa melihatnya. Pastikan tidak ada nomor rangka, pelat nomor, atau wajah orang." labelYa="Ya, tampilkan" steps={["Menyimpan…"]}>Tampilkan</TombolKonfirmasi>}
                </form>
              )}
              {(f.milikSaya || role === "SUPER_ADMIN") && !selesai && (
                <form action={hapusFotoBarang}><input type="hidden" name="id" value={f.id} /><input type="hidden" name="resi" value={resi} /><input type="hidden" name="kembali" value={kembali} /><SubmitButton className="btn ghost sm" steps={["Menghapus…"]}>Hapus</SubmitButton></form>
              )}
            </figure>
          ))}
        </div>
      )}
      {bisaTambah && <FotoBarang resi={resi} kembali={kembali} catatanAwal={catatanAwal} sisa={12 - daftar.length} />}
    </section>
  );
}

import { staffRpc } from "@/lib/supabase/server";
import SubmitButton from "./SubmitButton";
import UbahSheet from "./UbahSheet";
import SumberPelanggan from "./SumberPelanggan";
import { ubahBayar, ubahSumber } from "@/app/app/revisi/actions";

const NAMA_SUMBER: Record<string, string> = { OWNER: "Dari Owner", MARKETING: "Marketing", LANGSUNG: "Datang langsung" };
const NAMA_BAYAR: Record<string, string> = { TRANSFER: "Transfer", COD: "COD", TUNAI: "Tunai (cash)", TAGIH: "Ditagih" };

/** Tombol ubah cepat untuk Kasir: sumber pelanggan dan cara bayar pada resi yang sudah dibuat. */
export default async function UbahCepat({ id, status, caraBayar, tujuanSulsel }: { id: string; status: string; caraBayar?: string | null; tujuanSulsel: boolean }) {
  if (["DELIVERED", "CANCELLED"].includes(status)) return null;
  const [info, mkt] = await Promise.all([
    staffRpc<{ sumber: string | null; marketingId: string | null; marketingNama: string | null } | null>("resi_sumber_info", { p_id: id }),
    staffRpc<{ id: string; nama: string }[]>("marketing_list"),
  ]);
  const i = info.data;
  if (!i && info.error) return null;
  const cara = caraBayar ?? "";
  return (
    <section className="card ubahcepat" aria-label="Ubah cepat">
      <h2 className="tbjudul">Ubah cepat</h2>
      <div className="ucgrid">
        <UbahSheet label="Sumber pelanggan" nilai={`${i?.sumber ? NAMA_SUMBER[i.sumber] : "Belum dicatat"}${i?.sumber === "MARKETING" && i.marketingNama ? `: ${i.marketingNama}` : ""}`} judul="Ubah sumber pelanggan">
          <form action={ubahSumber} className="stack">
            <input type="hidden" name="id" value={id} />
            <SumberPelanggan daftar={mkt.data ?? []} />
            <SubmitButton className="btn green block" steps={["Menyimpan sumber…"]}>Simpan sumber</SubmitButton>
          </form>
        </UbahSheet>
        <UbahSheet label="Cara bayar" nilai={NAMA_BAYAR[cara] ?? "Belum dicatat"} judul="Ubah cara bayar">
          <form action={ubahBayar} className="stack">
            <input type="hidden" name="id" value={id} />
            <fieldset className="kchips rbf" aria-label="Cara bayar">
              <legend className="f">Cara bayar</legend>
              <label className="kchip"><input type="radio" name="bayar" value="TRANSFER" defaultChecked={cara === "TRANSFER"} required /> Transfer</label>
              <label className="kchip"><input type="radio" name="bayar" value="TUNAI" defaultChecked={cara === "TUNAI"} /> Tunai (cash)</label>
              <label className="kchip" style={tujuanSulsel ? undefined : { opacity: 0.5 }}><input type="radio" name="bayar" value="COD" defaultChecked={cara === "COD"} disabled={!tujuanSulsel} /> COD</label>
              {!tujuanSulsel && <p className="hint" style={{ flexBasis: "100%", margin: 0 }}>COD hanya untuk tujuan Sulawesi Selatan.</p>}
            </fieldset>
            <SubmitButton className="btn green block" steps={["Menyimpan cara bayar…"]}>Simpan cara bayar</SubmitButton>
          </form>
        </UbahSheet>
      </div>
    </section>
  );
}

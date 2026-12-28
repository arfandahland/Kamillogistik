import SubmitButton from "@/components/SubmitButton";
import { JENIS_KENDARAAN } from "@/lib/sjDriver";
import { ST_ARMADA, type Kendaraan } from "@/lib/armada";
import { simpanKendaraan } from "./actions";

export default function FormKendaraan({ k, cabang }: { k?: Kendaraan; cabang: { id: string; nama: string }[] }) {
  const id = (n: string) => `kd-${k?.id ?? "baru"}-${n}`;
  const isian = (n: string, label: string, p: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="rbf"><label className="f" htmlFor={id(n)}>{label}</label><input id={id(n)} name={n} autoComplete="off" {...p} /></div>);
  return (
    <form action={simpanKendaraan} className="stack">
      {k && <input type="hidden" name="id" value={k.id} />}
      {cabang.length === 1 ? <input type="hidden" name="cabang" value={cabang[0]!.id} /> : (
        <div className="rbf"><label className="f" htmlFor={id("cabang")}>Cabang</label><select id={id("cabang")} name="cabang" required defaultValue={k?.cabangId ?? ""}><option value="" disabled>Pilih cabang</option>{cabang.map((c) => <option key={c.id} value={c.id}>{c.nama}</option>)}</select></div>)}
      <div className="rbrow">
        {isian("plat", "Plat nomor", { required: true, maxLength: 15, autoCapitalize: "characters", placeholder: "DD 1234 XY", defaultValue: k?.plat })}
        <div className="rbf"><label className="f" htmlFor={id("jenis")}>Jenis kendaraan</label><select id={id("jenis")} name="jenis" required defaultValue={k?.jenis ?? ""}><option value="" disabled>Pilih jenis</option>{JENIS_KENDARAAN.map((j) => <option key={j} value={j}>{j}</option>)}</select></div>
      </div>
      <div className="rbrow">
        {isian("kg", "Kapasitas (kg)", { type: "number", min: 1, max: 100000, inputMode: "numeric", defaultValue: k?.kg ?? "" })}
        {isian("cbm", "Kapasitas (CBM)", { type: "number", min: 0.01, max: 200, step: "0.01", inputMode: "decimal", defaultValue: k?.cbm ?? "" })}
      </div>
      <div className="rbf"><label className="f" htmlFor={id("status")}>Status</label><select id={id("status")} name="status" defaultValue={k?.status ?? "SIAP"}>{Object.entries(ST_ARMADA).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
      <div className="rbrow">
        {isian("stnk", "STNK berlaku sampai", { type: "date", defaultValue: k?.stnk ?? "" })}
        {isian("kir", "KIR berlaku sampai", { type: "date", defaultValue: k?.kir ?? "" })}
      </div>
      <div className="rbrow">
        {isian("asuransi", "Asuransi berlaku sampai", { type: "date", defaultValue: k?.asuransi ?? "" })}
        {isian("servis", "Servis berikutnya", { type: "date", defaultValue: k?.servis ?? "" })}
      </div>
      {isian("catatan", "Catatan (boleh kosong)", { maxLength: 300, defaultValue: k?.catatan ?? "" })}
      <SubmitButton className="btn green" steps={["Menyimpan…"]}>Simpan kendaraan</SubmitButton>
    </form>
  );
}

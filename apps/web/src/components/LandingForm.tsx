"use client";
import { useRef, useState } from "react";
import SubmitButton from "./SubmitButton";
import Icon from "./Icon";
import { muatGambar } from "@/lib/imageTools";

export type LandingItem = { id: string; slug: string; nama: string; jabatan: string | null; ringkasan: string | null; bio: string | null; adaFoto: boolean; sosial: Record<string, string>; tautan: { label: string; url: string }[]; aktif: boolean };
const JARINGAN: [string, string][] = [["instagram", "Instagram"], ["tiktok", "TikTok"], ["facebook", "Facebook"], ["youtube", "YouTube"]];

/** Formulir landing profil: nama tautan, isi, foto (dikecilkan di HP), 4 media sosial, tautan tambahan. */
export default function LandingForm({ action, item, bawaanSos }: { action: (fd: FormData) => void | Promise<void>; item?: LandingItem; bawaanSos: Record<string, string> }) {
  const [foto, setFoto] = useState(""), [err, setErr] = useState(""), [sibuk, setSibuk] = useState(false);
  const inp = useRef<HTMLInputElement>(null);
  async function pilih(f: File | undefined) {
    setErr(""); if (!f) return; setSibuk(true);
    try {
      const c = await muatGambar(f);
      let sisi = 640, q = 0.85, out = "";
      for (let i = 0; i < 5; i++) {
        const sk = Math.min(1, sisi / Math.max(c.width, c.height));
        const t = document.createElement("canvas"); t.width = Math.round(c.width * sk); t.height = Math.round(c.height * sk);
        t.getContext("2d")!.drawImage(c, 0, 0, t.width, t.height);
        out = t.toDataURL("image/jpeg", q);
        if (out.length < 400_000) break;
        sisi = Math.round(sisi * 0.8); q = Math.max(0.55, q - 0.08);
      }
      if (out.length >= 480_000) throw new Error("Foto terlalu besar. Pilih foto lain.");
      setFoto(out);
    } catch (e) { setErr(e instanceof Error ? e.message : "Foto tidak bisa dibaca."); }
    setSibuk(false);
  }
  return (
    <form action={action} className="stack" style={{ gap: 12 }}>
      {item && <input type="hidden" name="id" value={item.id} />}
      <input type="hidden" name="foto" value={foto} />
      <div className="rbrow">
        <div className="rbf"><label className="f" htmlFor="lp-nama">Nama lengkap</label><input id="lp-nama" name="nama" required minLength={3} maxLength={120} defaultValue={item?.nama ?? ""} placeholder="Prastya Adimakayasa, S.H." /></div>
        <div className="rbf"><label className="f" htmlFor="lp-slug">Nama tautan (kamillogistik.com/p/…)</label><input id="lp-slug" name="slug" required pattern="[a-z0-9][a-z0-9\-]{1,38}[a-z0-9]" maxLength={40} defaultValue={item?.slug ?? ""} placeholder="prastya" autoCapitalize="none" /></div>
      </div>
      <div className="rbf"><label className="f" htmlFor="lp-jab">Jabatan atau keterangan singkat</label><input id="lp-jab" name="jabatan" maxLength={120} defaultValue={item?.jabatan ?? ""} /></div>
      <div className="rbf"><label className="f" htmlFor="lp-ring">Kalimat pembuka (maks. 240 huruf)</label><input id="lp-ring" name="ringkasan" maxLength={240} defaultValue={item?.ringkasan ?? ""} /></div>
      <div className="rbf"><label className="f" htmlFor="lp-bio">Tentang (profil lengkap)</label><textarea id="lp-bio" name="bio" rows={6} maxLength={3000} defaultValue={item?.bio ?? ""} /></div>
      <fieldset className="card stack" style={{ gap: 8 }}>
        <legend className="f">Media sosial (4 akun Kamil Logistik)</legend>
        {JARINGAN.map(([k, n]) => (
          <div className="rbf" key={k}><label className="f" htmlFor={`lp-${k}`}>{n}</label><input id={`lp-${k}`} name={`sos_${k}`} type="url" inputMode="url" defaultValue={item?.sosial?.[k] ?? bawaanSos[k] ?? ""} placeholder="https://" /></div>
        ))}
      </fieldset>
      <div className="rbf"><label className="f" htmlFor="lp-taut">Tautan tambahan (satu baris satu tautan: Judul | https://alamat, maks. 8)</label>
        <textarea id="lp-taut" name="tautan" rows={4} defaultValue={(item?.tautan ?? []).map((t) => `${t.label} | ${t.url}`).join("\n")} placeholder={"Cek resi | https://kamillogistik.com/lacak"} /></div>
      <div className="card stack" style={{ gap: 8 }}>
        <b>Foto profil (boleh kosong)</b>
        <input ref={inp} type="file" accept="image/*" hidden onChange={(e) => pilih(e.target.files?.[0])} />
        {foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={foto} alt="Pratinjau foto" style={{ width: 120, height: 120, objectFit: "cover", borderRadius: "50%" }} />}
        {err && <div className="err" role="alert">{err}</div>}
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="btn ghost" onClick={() => inp.current?.click()} disabled={sibuk}><Icon name="image" size={18} /> {sibuk ? "Memproses…" : foto ? "Ganti foto" : item?.adaFoto ? "Ganti foto yang ada" : "Pilih foto"}</button>
          {item?.adaFoto && <label className="kchip"><input type="checkbox" name="hapus_foto" /> Hapus foto lama</label>}
        </div>
      </div>
      <label className="kchip"><input type="checkbox" name="aktif" defaultChecked={item?.aktif ?? true} /> Aktif (bisa dibuka publik)</label>
      <SubmitButton steps={["Menyimpan…"]}>{item ? "Simpan perubahan" : "Buat landing profil"}</SubmitButton>
    </form>
  );
}

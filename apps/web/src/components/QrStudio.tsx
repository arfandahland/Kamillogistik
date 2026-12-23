"use client";
import { useEffect, useMemo, useState } from "react";
import Icon from "./Icon";
import { useToast } from "./Toast";
import { kontras, susunSvg, svgKePng, urlKeDataUrl, type Gaya } from "@/lib/qrCompose";
import { konfig, vcard } from "@/lib/landing";
import type { ProfilAdmin } from "./BrandingEditor";

type Jenis = "bio" | "profil" | "vcard" | "kustom" | "barcode";
const JENIS: [Jenis, string][] = [["bio", "QR Bio-link media sosial"], ["profil", "QR Profil website"], ["vcard", "QR Kartu nama (vCard)"], ["kustom", "QR kustom (link atau teks)"], ["barcode", "Barcode kode resi"]];
const LABEL_BAWAAN: Record<Jenis, string> = { bio: "SCAN UNTUK MEDIA SOSIAL", profil: "SCAN PROFIL KAMI", vcard: "SIMPAN KONTAK OWNER", kustom: "SCAN DI SINI", barcode: "" };

/** Studio QR dan barcode: satu panel, empat jenis QR plus barcode, gaya warna, logo di tengah, bingkai, unduh PNG/SVG. */
export default function QrStudio({ profil, origin }: { profil: ProfilAdmin[]; origin: string }) {
  const toast = useToast();
  const [pid, setPid] = useState(profil[0]?.id ?? "");
  const p = profil.find((x) => x.id === pid) ?? profil[0];
  const [jenis, setJenis] = useState<Jenis>("bio");
  const [gaya, setGaya] = useState<Gaya>("eksekutif");
  const [pakaiLogo, setPakaiLogo] = useState(true);
  const [bingkai, setBingkai] = useState(true);
  const [label, setLabel] = useState(LABEL_BAWAAN.bio);
  const [kustom, setKustom] = useState("https://kamillogistik.com");
  const [resi, setResi] = useState("KLE-MKS-GTO-261223-1042");
  const [raw, setRaw] = useState(""), [logoUrl, setLogoUrl] = useState<string | null>(null), [err, setErr] = useState("");

  const isi = useMemo(() => {
    if (!p) return jenis === "kustom" ? kustom : jenis === "barcode" ? resi : "";
    const c = konfig(p.config);
    if (jenis === "bio") return `${origin}/p/${p.slug}/bio`;
    if (jenis === "profil") return `${origin}/p/${p.slug}`;
    if (jenis === "vcard") return vcard({ nama: p.nama, jabatan: p.jabatan, kontak: c.kontak });
    return jenis === "kustom" ? kustom : resi;
  }, [p, jenis, kustom, resi, origin]);

  useEffect(() => { setLabel(LABEL_BAWAAN[jenis]); }, [jenis]);
  useEffect(() => {
    let batal = false;
    const src = p?.adaLogo ? `/p/${p.slug}/logo` : "/logo.webp";
    urlKeDataUrl(src).then((u) => { if (!batal) setLogoUrl(u); }).catch(() => { if (!batal) setLogoUrl(null); });
    return () => { batal = true; };
  }, [p?.slug, p?.adaLogo]);
  useEffect(() => {
    if (!isi.trim()) { setRaw(""); return; }
    const ac = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/app/branding/qr?k=${jenis === "barcode" ? "barcode" : "qr"}&t=${encodeURIComponent(isi)}`, { signal: ac.signal });
        if (!r.ok) throw new Error(await r.text());
        setRaw(await r.text()); setErr("");
      } catch (e) { if ((e as Error).name !== "AbortError") { setRaw(""); setErr(e instanceof Error ? e.message : "Kode gagal dibuat"); } }
    }, 250);
    return () => { clearTimeout(t); ac.abort(); };
  }, [isi, jenis]);

  const hasil = useMemo(() => raw ? susunSvg({ raw, gaya, jenis: jenis === "barcode" ? "barcode" : "qr", logo: pakaiLogo && jenis !== "barcode" ? logoUrl : null, label: bingkai && jenis !== "barcode" ? label : "", ikon: bingkai && jenis === "bio", caption: jenis === "barcode" ? resi : undefined }) : null, [raw, gaya, jenis, pakaiLogo, logoUrl, bingkai, label, resi]);
  const rasio = kontras(gaya);
  const nama = `kamil-${jenis}-${p?.slug ?? "kode"}`;
  const unduh = (blob: Blob, ext: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${nama}.${ext}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  async function png() { if (!hasil) return; try { unduh(await svgKePng(hasil.svg, hasil.w, hasil.h), "png"); toast.ok("PNG resolusi tinggi diunduh."); } catch (e) { toast.err(e instanceof Error ? e.message : "PNG gagal dibuat"); } }
  function svg() { if (!hasil) return; unduh(new Blob([hasil.svg], { type: "image/svg+xml" }), "svg"); toast.ok("SVG vektor diunduh. Cocok untuk percetakan kartu nama dan banner."); }
  async function salin(t: string, pesan: string) { try { await navigator.clipboard.writeText(t); toast.ok(pesan); } catch { toast.err("Peramban menolak menyalin. Salin manual dari kolom."); } }

  return (
    <div className="qrs-grid">
      <div className="card stack" style={{ gap: 10 }}>
        {profil.length > 0 && (jenis === "bio" || jenis === "profil" || jenis === "vcard") && (
          <div className="rbf"><label className="f" htmlFor="q-prof">Profil</label>
            <select id="q-prof" value={p?.id ?? ""} onChange={(e) => setPid(e.target.value)}>{profil.map((x) => <option key={x.id} value={x.id}>{x.nama} (/p/{x.slug})</option>)}</select></div>)}
        <div className="rbf"><label className="f" htmlFor="q-jenis">Jenis kode</label>
          <select id="q-jenis" value={jenis} onChange={(e) => setJenis(e.target.value as Jenis)}>{JENIS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
        {jenis === "kustom" && <div className="rbf"><label className="f" htmlFor="q-kus">Link atau teks</label><input id="q-kus" value={kustom} maxLength={1000} onChange={(e) => setKustom(e.target.value)} /></div>}
        {jenis === "barcode" && <div className="rbf"><label className="f" htmlFor="q-resi">Kode resi atau kode lain</label><input id="q-resi" value={resi} maxLength={60} onChange={(e) => setResi(e.target.value)} /></div>}
        <div className="rbf"><span className="f">Gaya warna</span>
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            <button type="button" className={`kchip ${gaya === "hitam" ? "on" : ""}`} aria-pressed={gaya === "hitam"} onClick={() => setGaya("hitam")}>Hitam-putih (standar cetak)</button>
            <button type="button" className={`kchip ${gaya === "eksekutif" ? "on" : ""}`} aria-pressed={gaya === "eksekutif"} onClick={() => setGaya("eksekutif")}>Teal-navy, bingkai emas</button>
          </div></div>
        {jenis !== "barcode" && <>
          <label className="kchip"><input type="checkbox" checked={pakaiLogo} onChange={(e) => setPakaiLogo(e.target.checked)} /> Logo Kamil di tengah QR (koreksi galat tinggi)</label>
          <label className="kchip"><input type="checkbox" checked={bingkai} onChange={(e) => setBingkai(e.target.checked)} /> Bingkai dan label</label>
          {bingkai && <div className="rbf"><label className="f" htmlFor="q-lab">Teks label</label><input id="q-lab" value={label} maxLength={40} onChange={(e) => setLabel(e.target.value.toUpperCase())} /></div>}
        </>}
        <p className={rasio >= 7 ? "muted" : "err"} style={{ margin: 0, fontSize: 13 }} role="status">Kontras kode terhadap latar: {rasio.toFixed(1)}:1 {rasio >= 7 ? "(baik, mudah dipindai)" : "(terlalu rendah, ganti gaya)"}. Zona tenang 4 modul dan koreksi galat tinggi sudah dipasang.</p>
        {p && (jenis === "bio") && <div className="row" style={{ gap: 8 }}><input readOnly value={`${origin}/p/${p.slug}/bio`} aria-label="Link bio" style={{ flex: 1 }} onFocus={(e) => e.currentTarget.select()} /><button type="button" className="btn ghost" onClick={() => salin(`${origin}/p/${p.slug}/bio`, "Link bio disalin.")}><Icon name="copy" size={18} /> Salin link bio</button></div>}
        {!p && jenis !== "kustom" && jenis !== "barcode" && <p className="err" style={{ margin: 0 }}>Buat profil dulu di tab Generator Profil Website.</p>}
      </div>
      <div className="stack" style={{ gap: 10 }}>
        <div className="qrs-hasil" aria-live="polite">
          {err && <div className="err" role="alert">{err}</div>}
          {hasil ? <div role="img" aria-label="Pratinjau kode" dangerouslySetInnerHTML={{ __html: hasil.svg }} /> : !err && <span>Mengisi…</span>}
        </div>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="btn shine" disabled={!hasil} onClick={png}>Download PNG resolusi tinggi</button>
          <button type="button" className="btn" disabled={!hasil} onClick={svg}>Download SVG (vektor)</button>
        </div>
        {jenis === "bio" && <p className="muted" style={{ margin: 0, fontSize: 13 }}>Saat dipindai, QR membuka satu halaman berisi tombol WhatsApp Owner dan 4 media sosial resmi Kamil Logistik.</p>}
        {jenis === "vcard" && <p className="muted" style={{ margin: 0, fontSize: 13 }}>Saat dipindai, HP menawarkan menyimpan kontak Owner (nama, jabatan, WhatsApp, email, website).</p>}
      </div>
    </div>
  );
}

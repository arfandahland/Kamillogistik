"use client";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Icon from "./Icon";
import LandingView from "./LandingView";
import { useToast } from "./Toast";
import { muatGambar } from "@/lib/imageTools";
import { LANDING_CSS } from "@/lib/landingCss";
import { konfig, type Cabang, type Config, type Landing } from "@/lib/landing";
import { hapusProfil, simpanProfil } from "@/app/app/branding/actions";

export type ProfilAdmin = Landing & { id: string; aktif: boolean; at?: string };
const BAGIAN: [keyof Config["bagian"], string][] = [["hero", "Hero 3D"], ["cek", "Widget cek resi"], ["ongkir", "Kalkulator estimasi ongkir"], ["statistik", "Statistik"], ["layanan", "Layanan"], ["cabang", "Jaringan cabang"], ["owner", "Profil owner"], ["footer", "Footer"]];
const SOS: [string, string][] = [["instagram", "Instagram"], ["tiktok", "TikTok"], ["facebook", "Facebook"], ["youtube", "YouTube"]];

function gambar(c: HTMLCanvasElement, mime: string, q: number) { return c.toDataURL(mime, q); }

/** Editor profil website: form di kiri, pratinjau langsung (desktop/HP) di kanan, simpan, publish, dan ekspor HTML. */
export default function BrandingEditor({ item, bawaanSos, origin }: { item: ProfilAdmin | null; bawaanSos: Record<string, string>; origin: string }) {
  const router = useRouter(), toast = useToast();
  const [sibuk, mulai] = useTransition();
  const [f, setF] = useState(() => ({
    slug: item?.slug ?? "", nama: item?.nama ?? "", jabatan: item?.jabatan ?? "Founder & Owner", ringkasan: item?.ringkasan ?? "", bio: item?.bio ?? "",
    sosial: { ...bawaanSos, ...(item?.sosial ?? {}) } as Record<string, string>,
    tautan: (item?.tautan ?? []).map((t) => `${t.label} | ${t.url}`).join("\n"), aktif: item?.aktif ?? false,
  }));
  const [cfg, setCfg] = useState<Config>(() => konfig(item?.config));
  const [foto, setFoto] = useState<string | null>(null), [hapusFoto, setHapusFoto] = useState(false);
  const [logo, setLogo] = useState<string | null>(null), [hapusLogo, setHapusLogo] = useState(false);
  const [fokus, setFokus] = useState(20);
  const sumberFoto = useRef<HTMLCanvasElement | null>(null);
  const [perangkat, setPerangkat] = useState<"desktop" | "hp">("desktop");
  const panel = useRef<HTMLDivElement>(null), [zoom, setZoom] = useState(0.5);
  const inFoto = useRef<HTMLInputElement>(null), inLogo = useRef<HTMLInputElement>(null);
  const lebarFrame = perangkat === "hp" ? 390 : 1080;
  useEffect(() => {
    const el = panel.current; if (!el) return;
    const h = () => setZoom(Math.min(1, (el.clientWidth - 2) / lebarFrame));
    h(); const ro = new ResizeObserver(h); ro.observe(el); return () => ro.disconnect();
  }, [lebarFrame]);

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const setBagian = (k: keyof Config["bagian"], v: boolean) => setCfg((c) => ({ ...c, bagian: { ...c.bagian, [k]: v } }));
  const setTema = (k: keyof Config["tema"], v: boolean) => setCfg((c) => ({ ...c, tema: { ...c.tema, [k]: v } }));
  const setKontak = (k: keyof Config["kontak"], v: string) => setCfg((c) => ({ ...c, kontak: { ...c.kontak, [k]: v } }));
  const setCabang = (i: number, k: keyof Cabang, v: string) => setCfg((c) => ({ ...c, cabang: c.cabang.map((b, j) => (j === i ? { ...b, [k]: v } : b)) }));

  function potongFoto(sumber: HTMLCanvasElement, y: number) {
    // Potong persegi panjang 13:16 (potret) dari sumber; posisi vertikal dipilih supaya wajah tidak terpotong.
    const rasio = 13 / 16; let cw = sumber.width, ch = cw / rasio;
    if (ch > sumber.height) { ch = sumber.height; cw = ch * rasio; }
    const sx = (sumber.width - cw) / 2, sy = (sumber.height - ch) * (y / 100);
    const t = document.createElement("canvas"); t.width = 520; t.height = 640;
    t.getContext("2d")!.drawImage(sumber, sx, sy, cw, ch, 0, 0, 520, 640);
    setFoto(gambar(t, "image/jpeg", 0.86)); setHapusFoto(false);
  }
  async function pilihFoto(file?: File) {
    if (!file) return;
    try { const c = await muatGambar(file); sumberFoto.current = c; setFokus(20); potongFoto(c, 20); toast.ok("Foto owner dimuat. Geser “Posisi wajah” bila perlu."); }
    catch (e) { toast.err(e instanceof Error ? e.message : "Foto tidak bisa dibaca."); }
  }
  async function pilihLogo(file?: File) {
    if (!file) return;
    try {
      const c = await muatGambar(file), sk = Math.min(1, 512 / Math.max(c.width, c.height));
      const t = document.createElement("canvas"); t.width = Math.round(c.width * sk); t.height = Math.round(c.height * sk);
      t.getContext("2d")!.drawImage(c, 0, 0, t.width, t.height);
      let u = gambar(t, "image/png", 1); if (u.length > 380_000) u = gambar(t, "image/webp", 0.9);
      if (u.length > 380_000) throw new Error("Logo terlalu besar. Pilih berkas yang lebih kecil.");
      setLogo(u); setHapusLogo(false); toast.ok("Logo dimuat.");
    } catch (e) { toast.err(e instanceof Error ? e.message : "Logo tidak bisa dibaca."); }
  }

  const tautanList = useMemo(() => f.tautan.split("\n").map((b) => b.trim()).filter(Boolean).map((b) => { const [l, ...u] = b.split("|"); return u.length ? { label: l!.trim(), url: u.join("|").trim() } : { label: "Tautan", url: l!.trim() }; }), [f.tautan]);
  const pratinjau: Landing = { slug: f.slug || "contoh", nama: f.nama || "Nama Lengkap", jabatan: f.jabatan || null, ringkasan: f.ringkasan || null, bio: f.bio || null, adaFoto: !!foto || (!!item?.adaFoto && !hapusFoto), adaLogo: !!logo || (!!item?.adaLogo && !hapusLogo), sosial: f.sosial, tautan: tautanList, config: cfg };
  const fotoSrc = foto ?? (item?.adaFoto && !hapusFoto ? `/p/${item.slug}/foto?v=${item.at ?? ""}` : undefined);
  const logoSrc = logo ?? (item?.adaLogo && !hapusLogo ? `/p/${item.slug}/logo?v=${item.at ?? ""}` : "/logo.webp");
  const qrKosong = '<svg viewBox="0 0 10 10" xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10" fill="#fff"/><path d="M1 1h3v3H1zM6 1h3v3H6zM1 6h3v3H1zM6 6h1v1H6zM8 7h1v2H7V8h1z"/></svg>';

  function simpan(publish: boolean) {
    mulai(async () => {
      const r = await simpanProfil({ id: item?.id ?? null, slug: f.slug, nama: f.nama, jabatan: f.jabatan, ringkasan: f.ringkasan, bio: f.bio, foto, hapusFoto, logo, hapusLogo, sosial: f.sosial, tautan: tautanList, config: cfg, aktif: publish ? true : f.aktif });
      if (!r.ok) { toast.err(r.error ?? "Gagal menyimpan"); return; }
      if (publish) set("aktif", true);
      toast.ok(publish ? `Profil terbit: ${origin}/p/${r.slug}` : "Konfigurasi tersimpan.");
      if (!item || item.slug !== r.slug) router.push(`/app/branding?id=${r.id}`); else router.refresh();
    });
  }
  async function salinHtml(unduh: boolean) {
    if (!item) { toast.err("Simpan profil dulu, baru kode HTML bisa dibuat."); return; }
    try {
      const r = await fetch(`/app/branding/export?id=${item.id}`); const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Gagal membuat kode HTML");
      if (unduh) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([j.html], { type: "text/html" })); a.download = `profil-${j.nama}.html`; a.click(); URL.revokeObjectURL(a.href); toast.ok("Berkas HTML diunduh."); }
      else { try { await navigator.clipboard.writeText(j.html); toast.ok("Kode HTML disalin."); } catch { toast.err("Peramban menolak menyalin. Gunakan tombol Unduh HTML."); } }
    } catch (e) { toast.err(e instanceof Error ? e.message : "Gagal membuat kode HTML"); }
  }
  function hapus() {
    if (!item || !window.confirm(`Hapus profil “${item.nama}” beserta tautannya? Tindakan ini tidak bisa dibatalkan.`)) return;
    mulai(async () => { const r = await hapusProfil(item.id); if (!r.ok) toast.err(r.error ?? "Gagal menghapus"); else { toast.ok("Profil dihapus."); router.push("/app/branding"); } });
  }

  return (
    <div className="brd-split">
      <div className="brd-form stack" style={{ gap: 10 }}>
        <details className="card brd-sec" open><summary><b>1. Identitas dan branding</b></summary>
          <div className="stack" style={{ gap: 10, marginTop: 10 }}>
            <div className="rbf"><label className="f" htmlFor="b-nama">Nama owner</label><input id="b-nama" value={f.nama} maxLength={120} onChange={(e) => set("nama", e.target.value)} /></div>
            <div className="rbf"><label className="f" htmlFor="b-jab">Jabatan</label><input id="b-jab" value={f.jabatan} maxLength={120} onChange={(e) => set("jabatan", e.target.value)} /></div>
            <div className="rbf"><label className="f" htmlFor="b-slug">Nama tautan (kamillogistik.com/p/…)</label><input id="b-slug" value={f.slug} maxLength={40} autoCapitalize="none" onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} /></div>
            <div className="rbf"><label className="f" htmlFor="b-slogan">Slogan utama</label><input id="b-slogan" value={cfg.slogan} maxLength={80} onChange={(e) => setCfg((c) => ({ ...c, slogan: e.target.value }))} /></div>
            <div className="rbf"><label className="f" htmlFor="b-ring">Kalimat pembuka (maks. 240 huruf)</label><input id="b-ring" value={f.ringkasan} maxLength={240} onChange={(e) => set("ringkasan", e.target.value)} /></div>
            <div className="rbf"><label className="f" htmlFor="b-bio">Profil owner (tentang)</label><textarea id="b-bio" rows={5} value={f.bio} maxLength={3000} onChange={(e) => set("bio", e.target.value)} /></div>
            <div className="card stack" style={{ gap: 8 }}>
              <b>Foto owner</b>
              <input ref={inFoto} type="file" accept="image/*" hidden onChange={(e) => { pilihFoto(e.target.files?.[0]); e.target.value = ""; }} />
              <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                <button type="button" className="btn ghost" onClick={() => inFoto.current?.click()}><Icon name="image" size={18} /> {fotoSrc ? "Ganti foto" : "Pilih foto"}</button>
                {item?.adaFoto && !foto && <label className="kchip"><input type="checkbox" checked={hapusFoto} onChange={(e) => setHapusFoto(e.target.checked)} /> Hapus foto lama</label>}
              </div>
              {sumberFoto.current && <label className="f" style={{ display: "grid", gap: 4 }}>Posisi wajah (geser sampai wajah di tengah)
                <input type="range" min={0} max={100} value={fokus} onChange={(e) => { const v = Number(e.target.value); setFokus(v); potongFoto(sumberFoto.current!, v); }} /></label>}
            </div>
            <div className="card stack" style={{ gap: 8 }}>
              <b>Logo Kamil Logistik</b>
              <input ref={inLogo} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { pilihLogo(e.target.files?.[0]); e.target.value = ""; }} />
              <div className="row" style={{ gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoSrc} alt="Logo saat ini" width={44} height={44} style={{ background: "#fff", borderRadius: 10, padding: 3, objectFit: "contain" }} />
                <button type="button" className="btn ghost" onClick={() => inLogo.current?.click()}>Ganti logo</button>
                {(item?.adaLogo || logo) && <label className="kchip"><input type="checkbox" checked={hapusLogo} onChange={(e) => { setHapusLogo(e.target.checked); if (e.target.checked) setLogo(null); }} /> Pakai logo bawaan</label>}
              </div>
            </div>
          </div>
        </details>

        <details className="card brd-sec"><summary><b>2. Tema visual</b></summary>
          <div className="stack" style={{ gap: 6, marginTop: 10 }}>
            <label className="kchip"><input type="checkbox" checked={cfg.tema.glass} onChange={(e) => setTema("glass", e.target.checked)} /> Efek Glassmorphism</label>
            <label className="kchip"><input type="checkbox" checked={cfg.tema.tilt} onChange={(e) => setTema("tilt", e.target.checked)} /> Gerak 3D (kartu miring mengikuti kursor)</label>
            <label className="kchip"><input type="checkbox" checked={cfg.tema.waves} onChange={(e) => setTema("waves", e.target.checked)} /> Gelombang bercahaya bergerak</label>
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>Warna mengikuti identitas Dark Executive: navy #041219, teal #0d9488, emas #d4af37.</p>
          </div>
        </details>

        <details className="card brd-sec"><summary><b>3. Bagian yang ditampilkan</b></summary>
          <div className="brd-chips" style={{ marginTop: 10 }}>{BAGIAN.map(([k, n]) => <label key={k} className="kchip"><input type="checkbox" checked={cfg.bagian[k]} onChange={(e) => setBagian(k, e.target.checked)} /> {n}</label>)}</div>
        </details>

        <details className="card brd-sec"><summary><b>4. Kontak utama</b></summary>
          <div className="stack" style={{ gap: 10, marginTop: 10 }}>
            <div className="rbf"><label className="f" htmlFor="b-wa">WhatsApp</label><input id="b-wa" inputMode="tel" value={cfg.kontak.wa} onChange={(e) => setKontak("wa", e.target.value)} /></div>
            <div className="rbf"><label className="f" htmlFor="b-em">Email</label><input id="b-em" type="email" value={cfg.kontak.email} onChange={(e) => setKontak("email", e.target.value)} /></div>
            <div className="rbf"><label className="f" htmlFor="b-web">Website</label><input id="b-web" value={cfg.kontak.web} onChange={(e) => setKontak("web", e.target.value)} /></div>
          </div>
        </details>

        <details className="card brd-sec"><summary><b>5. Jaringan cabang ({cfg.cabang.length})</b></summary>
          <div className="stack" style={{ gap: 10, marginTop: 10 }}>
            {cfg.cabang.map((b, i) => (
              <div key={i} className="card stack" style={{ gap: 6 }}>
                <div className="row" style={{ gap: 8 }}><input aria-label="Kota" placeholder="Kota" value={b.kota} onChange={(e) => setCabang(i, "kota", e.target.value)} style={{ flex: 1 }} />
                  <button type="button" className="btn ghost" aria-label={`Hapus cabang ${b.kota}`} onClick={() => setCfg((c) => ({ ...c, cabang: c.cabang.filter((_, j) => j !== i) }))}><Icon name="trash" size={18} /></button></div>
                <input aria-label="Alamat" placeholder="Alamat" value={b.alamat ?? ""} onChange={(e) => setCabang(i, "alamat", e.target.value)} />
                <input aria-label="Jam operasional" placeholder="Jam operasional (mis. Sen–Sab 08.00–17.00)" value={b.jam ?? ""} onChange={(e) => setCabang(i, "jam", e.target.value)} />
                <input aria-label="Link Google Maps" placeholder="Link Google Maps (https://…)" value={b.maps ?? ""} onChange={(e) => setCabang(i, "maps", e.target.value)} />
                <input aria-label="Kontak admin cabang" placeholder="Kontak admin cabang" value={b.kontak ?? ""} onChange={(e) => setCabang(i, "kontak", e.target.value)} />
              </div>))}
            <button type="button" className="btn ghost" onClick={() => setCfg((c) => ({ ...c, cabang: [...c.cabang, { kota: "" }] }))}><Icon name="plus" size={18} /> Tambah cabang</button>
          </div>
        </details>

        <details className="card brd-sec"><summary><b>6. Media sosial dan tautan</b></summary>
          <div className="stack" style={{ gap: 10, marginTop: 10 }}>
            {SOS.map(([k, n]) => <div className="rbf" key={k}><label className="f" htmlFor={`b-${k}`}>{n}</label><input id={`b-${k}`} type="url" inputMode="url" placeholder="https://" value={f.sosial[k] ?? ""} onChange={(e) => set("sosial", { ...f.sosial, [k]: e.target.value })} /></div>)}
            <div className="rbf"><label className="f" htmlFor="b-taut">Tautan tambahan (satu baris satu tautan: Judul | https://alamat, maks. 8)</label><textarea id="b-taut" rows={3} value={f.tautan} onChange={(e) => set("tautan", e.target.value)} /></div>
            <div className="rbf"><label className="f" htmlFor="b-stat">Statistik (satu baris: angka | keterangan)</label>
              <textarea id="b-stat" rows={3} value={cfg.statistik.map((s) => `${s.angka} | ${s.label}`).join("\n")} onChange={(e) => setCfg((c) => ({ ...c, statistik: e.target.value.split("\n").map((b) => b.split("|")).filter((p) => p.length >= 2).map((p) => ({ angka: p[0]!.trim(), label: p.slice(1).join("|").trim() })).filter((s) => s.angka && s.label) }))} /></div>
          </div>
        </details>

        <div className="card stack brd-aksi" style={{ gap: 8 }}>
          <label className="kchip"><input type="checkbox" checked={f.aktif} onChange={(e) => set("aktif", e.target.checked)} /> Terbit (bisa dibuka publik)</label>
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn" disabled={sibuk} onClick={() => simpan(false)}>{sibuk ? "Menyimpan…" : "Simpan konfigurasi"}</button>
            <button type="button" className="btn shine" disabled={sibuk} onClick={() => simpan(true)}>Publish / update live</button>
          </div>
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn ghost" onClick={() => salinHtml(false)}><Icon name="copy" size={18} /> Salin kode HTML</button>
            <button type="button" className="btn ghost" onClick={() => salinHtml(true)}>Unduh HTML</button>
            {item && <a className="btn ghost" href={`/p/${item.slug}`} target="_blank" rel="noopener noreferrer">Buka halaman live</a>}
            {item && <button type="button" className="btn ghost" onClick={hapus}>Hapus profil</button>}
          </div>
          {item && <small className="muted">Tautan: {origin}/p/{item.slug}{item.aktif ? "" : " (belum terbit)"}</small>}
        </div>
      </div>

      <div className="brd-prev">
        <div className="row" style={{ gap: 8, marginBottom: 8, alignItems: "center" }}>
          <b>Pratinjau langsung</b>
          <span className="brd-sw" role="group" aria-label="Ukuran pratinjau">
            <button type="button" className={perangkat === "desktop" ? "on" : ""} aria-pressed={perangkat === "desktop"} onClick={() => setPerangkat("desktop")}>Desktop</button>
            <button type="button" className={perangkat === "hp" ? "on" : ""} aria-pressed={perangkat === "hp"} onClick={() => setPerangkat("hp")}>HP</button>
          </span>
        </div>
        <div ref={panel} className="brd-frame">
          <style dangerouslySetInnerHTML={{ __html: LANDING_CSS }} />
          <div style={{ width: lebarFrame, zoom, margin: "0 auto", height: perangkat === "hp" ? 760 : undefined, overflowY: perangkat === "hp" ? "auto" : undefined }}>
            <LandingView d={pratinjau} fotoSrc={fotoSrc} logoSrc={logoSrc} qr={qrKosong} />
          </div>
        </div>
      </div>
    </div>
  );
}

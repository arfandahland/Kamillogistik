import TiltKartu from "./TiltKartu";
import CekResiMini from "./CekResiMini";
import { PERUSAHAAN, SOSMED } from "@/lib/perusahaan";
import { digitWa, hanyaHttps, INISIAL, konfig, type Landing } from "@/lib/landing";

const HURUF: Record<string, string> = { instagram: "IG", tiktok: "TT", facebook: "FB", youtube: "YT" };

/** Tampilan landing profil. Dipakai halaman publik, pratinjau langsung di admin, dan ekspor HTML (statik: tanpa komponen interaktif). */
export default function LandingView({ d, fotoSrc, logoSrc, qr, base = "", statik = false }: { d: Landing; fotoSrc?: string; logoSrc: string; qr: string; base?: string; statik?: boolean }) {
  const c = konfig(d.config);
  const B = c.bagian, wa = `https://wa.me/${digitWa(c.kontak.wa)}`;
  const sos = SOSMED.map((s) => ({ ...s, url: hanyaHttps(d.sosial?.[s.kunci]) ?? s.url }));
  const Kartu = ({ children }: { children: React.ReactNode }) => statik ? <div className="lp-3d"><div className="lp-kartu3d">{children}</div></div> : <TiltKartu aktif={c.tema.tilt}>{children}</TiltKartu>;
  return (
    <div className="lp-root" data-glass={c.tema.glass ? "1" : "0"} data-waves={c.tema.waves ? "1" : "0"}>
      <div className="lp-waves" aria-hidden="true">
        <svg className="w2" viewBox="0 0 1440 150" preserveAspectRatio="none"><path d="M0 70 C240 10 480 130 720 70 C960 10 1200 130 1440 70 L1440 150 L0 150Z" fill="#0d9488" fillOpacity=".18" /><path d="M1440 70 C1680 10 1920 130 2160 70 C2400 10 2640 130 2880 70 L2880 150 L1440 150Z" fill="#0d9488" fillOpacity=".18" /></svg>
        <svg className="w1" viewBox="0 0 1440 150" preserveAspectRatio="none"><path d="M0 90 C240 40 480 140 720 90 C960 40 1200 140 1440 90 L1440 150 L0 150Z" fill="#00d2d3" fillOpacity=".14" /><path d="M1440 90 C1680 40 1920 140 2160 90 C2400 40 2640 140 2880 90 L2880 150 L1440 150Z" fill="#00d2d3" fillOpacity=".14" /></svg>
      </div>
      <div className="lp-in">
        <nav className="lp-nav" aria-label="Utama">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} alt="Logo Kamil Logistik Express" width={44} height={44} />
          <span><b>KAMIL LOGISTIK EXPRESS</b><small>{c.kontak.web}</small></span>
          <a className="lp-btn utama lp-wa" href={wa} target="_blank" rel="noopener noreferrer" style={{ minHeight: 40, padding: "0 16px", flex: "none" }}>WhatsApp</a>
        </nav>

        {B.hero && (
          <header className="lp-hero">
            <div>
              <span className="lp-chip">{c.slogan}</span>
              <h1>Kirim barang ke seluruh <em>Nusantara</em>, tarif jelas, bisa dipantau.</h1>
              <p>{d.ringkasan ?? "Jasa pengiriman barang antar pulau lewat laut, darat, dan udara."}</p>
              <div className="lp-aksi">
                <a className="lp-btn utama" href={wa} target="_blank" rel="noopener noreferrer">Hubungi WhatsApp</a>
                <a className="lp-btn" href={`${base}/lacak`}>Cek resi</a>
              </div>
            </div>
            <Kartu>
              <div className="lp-glass lp-hero-kartu">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoSrc} alt="" width={92} height={92} />
                <b style={{ fontSize: 20 }}>Kamil Logistik Express</b>
                <span className="lp-chip" style={{ fontSize: 11 }}>{c.slogan}</span>
                <div className="lp-moda"><span>Laut</span><span>Darat</span><span>Udara</span></div>
              </div>
            </Kartu>
          </header>
        )}

        {(B.cek || B.ongkir) && (
          <section className={`lp-sec ${B.cek && B.ongkir ? "lp-dua" : ""}`} style={B.hero ? { paddingTop: 0 } : undefined}>
            {B.cek && (
              <div className="lp-glass lp-cek"><h2 style={{ fontSize: 20, margin: "0 0 4px" }}>Cek resi</h2><p className="lp-sub" style={{ margin: "0 0 12px", color: "#8fb3b6" }}>Lihat posisi barang tanpa login.</p>
                {statik ? <form data-cek><input name="resi" placeholder="Masukkan nomor resi" aria-label="Nomor resi" required /><button className="lp-btn utama" type="submit">Lacak resi</button></form> : <CekResiMini />}
              </div>)}
            {B.ongkir && (
              <div className="lp-glass"><h2 style={{ fontSize: 20, margin: "0 0 4px" }}>Estimasi ongkos kirim</h2><p className="lp-sub" style={{ margin: "0 0 12px", color: "#8fb3b6" }}>Hitung perkiraan biaya berdasarkan kota tujuan dan berat. Harga final ditetapkan Kasir.</p>
                <a className="lp-btn emas" href={`${base}/ongkir`}>Buka kalkulator ongkir</a></div>)}
          </section>
        )}

        {B.statistik && c.statistik.length > 0 && (
          <section className="lp-sec"><div className="lp-glass lp-stat">{c.statistik.map((s, i) => <div key={i}><b>{s.angka}</b><span>{s.label}</span></div>)}</div></section>
        )}

        {B.layanan && (
          <section className="lp-sec"><h2>Layanan</h2><i className="lp-gar" />
            <div className="lp-grid">
              {[["L", "Laut", "Pengiriman antar pulau dengan kapal untuk muatan besar dan hemat."], ["D", "Darat", "Pengiriman truk dan kurir antar kota di satu pulau."], ["U", "Udara", "Pengiriman cepat untuk barang mendesak lewat pesawat."]].map(([ic, t, p]) => (
                <div key={t} className="lp-glass"><div className="lp-ic">{ic}</div><h3>{t}</h3><p>{p}</p></div>))}
            </div></section>
        )}

        {B.cabang && c.cabang.length > 0 && (
          <section className="lp-sec lp-cab"><h2>Jaringan cabang</h2><i className="lp-gar" />
            <div className="lp-grid">
              {c.cabang.map((b, i) => (
                <div key={i} className="lp-glass"><h3>{b.kota}</h3>
                  <dl>{b.alamat && <span>{b.alamat}</span>}{b.jam && <span>Jam: {b.jam}</span>}{b.kontak && <span>Admin: {b.kontak}</span>}</dl>
                  {hanyaHttps(b.maps) && <a className="lp-mini" href={hanyaHttps(b.maps)} target="_blank" rel="noopener noreferrer">Buka di Google Maps →</a>}
                </div>))}
            </div></section>
        )}

        {B.owner && (
          <section className="lp-sec"><div className="lp-glass lp-owner">
            <div className="lp-foto">{fotoSrc
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={fotoSrc} alt={d.nama} width={260} height={320} />
              : <span>{INISIAL(d.nama)}</span>}</div>
            <div>
              <h2>{d.nama}</h2>
              {d.jabatan && <div className="lp-jab">{d.jabatan.toUpperCase()}</div>}
              {d.bio && <p>{d.bio}</p>}
              <div className="lp-kontak">
                <a className="lp-btn utama" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp {c.kontak.wa}</a>
                <a className="lp-btn" href={`mailto:${c.kontak.email}`}>{c.kontak.email}</a>
              </div>
            </div></div></section>
        )}

        <section className="lp-sec"><h2>Ikuti Kamil Logistik</h2><i className="lp-gar" />
          <div className="lp-sosial">{sos.map((s) => <a key={s.kunci} href={s.url} target="_blank" rel="noopener noreferrer me"><b>{HURUF[s.kunci]} · {s.nama}</b><small>{s.akun}</small></a>)}</div>
          {d.tautan.length > 0 && <div className="lp-sosial" style={{ marginTop: 12 }}>{d.tautan.map((t) => hanyaHttps(t.url) && <a key={t.url} href={t.url} target="_blank" rel="noopener noreferrer"><b>{t.label}</b><small>{t.url.replace("https://", "")}</small></a>)}</div>}
        </section>

        <section className="lp-sec"><div className="lp-glass lp-qr">
          <div className="lp-qrk" role="img" aria-label="Kode QR halaman ini" dangerouslySetInnerHTML={{ __html: qr }} />
          <div><h2 style={{ fontSize: 20, margin: "0 0 4px" }}>Bagikan profil ini</h2><p style={{ margin: 0, color: "#8fb3b6" }}>Pindai kode QR dengan kamera HP.</p></div>
        </div></section>

        {B.footer && <footer className="lp-foot"><b>BEST PRICE • BEST SERVICE</b><span>{PERUSAHAAN.namaHukum} · {c.kontak.web}</span><span>{c.kontak.email} · {c.kontak.wa}</span></footer>}
      </div>
    </div>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { angka, ukuranRuang, hitungKontrak, isiPenanda, rupiah, tanggalIndo, uraiIsi, type Blok, type IsiKontrak, type Pihak } from "@kamil/core";
import { batalTtd, simpan, tandaTangan } from "@/app/kontrak/[token]/aksi";
import TandaTangan from "./TandaTangan";
import Ubah, { type Bagian } from "./Ubah";
import DenahEditor from "./DenahEditor";
import Denah3D, { BilikSatuan } from "./Denah3D";
import DenahGambar from "./DenahGambar";
import { unduhKontrak } from "./unduh";

type Peran = "p1" | "p2" | "s1" | "s2";
type Ttd = { nama: string; nik: string | null; gambar: string; waktu: string };
export type DataKontrak = {
  peran: "kelola" | "p1" | "p2"; versi: number; konten: IsiKontrak; diubah: string; ttd: Partial<Record<Peran, Ttd>>;
  kelola: { p1: string; p2: string; dilihatP1: string | null; dilihatP2: string | null } | null;
};
type Lembar = { jenis: "isi" } | { jenis: "bagikan" } | { jenis: "ttd"; peran: Peran } | { jenis: "ubah"; bagian: Bagian } | null;

const LABEL: Record<Peran, string> = { p1: "Pihak Pertama", p2: "Pihak Kedua", s1: "Saksi 1", s2: "Saksi 2" };
const waktu = (s: string) => new Date(s).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jayapura" }) + " WIT";

/** **tebal** di dalam teks biasa. */
const tebal = (t: string) => t.split("**").map((b, i) => (i % 2 ? <b key={i}>{b}</b> : b));

export default function Kontrak({ token, data }: { token: string; data: DataKontrak }) {
  const router = useRouter();
  const { peran, versi, konten: k, ttd, kelola } = data;
  const h = hitungKontrak(k);
  const admin = peran === "kelola";
  const [lembar, setLembar] = useState<Lembar>(null);
  const [pesan, setPesan] = useState<string | null>(null);
  const [membuat, setMembuat] = useState(false);
  const [mundur, setMundur] = useState(Math.min(4, k.sewaBulan));
  const garis = useRef<HTMLDivElement>(null);
  const jumlahTtd = Object.keys(ttd).length;
  const selesai = Boolean(ttd.p1 && ttd.p2);
  const saya: Peran | null = admin ? null : (peran as "p1" | "p2");

  // Tanda tangan dan perubahan dari pihak lain muncul sendiri.
  useEffect(() => {
    const segar = () => { if (!lembar && document.visibilityState === "visible") router.refresh(); };
    const t = setInterval(segar, 25_000);
    document.addEventListener("visibilitychange", segar);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", segar); };
  }, [lembar, router]);
  useEffect(() => {
    const gulir = () => { const d = document.documentElement; if (garis.current) garis.current.style.transform = `scaleX(${d.scrollTop / (d.scrollHeight - d.clientHeight || 1)})`; };
    addEventListener("scroll", gulir, { passive: true }); return () => removeEventListener("scroll", gulir);
  }, []);
  useEffect(() => { if (!pesan) return; const t = setTimeout(() => setPesan(null), 4000); return () => clearTimeout(t); }, [pesan]);

  async function unduh() {
    setMembuat(true);
    try { await unduhKontrak(`Kontrak-Sewa-Ruko-${k.kota.replace(/^Kota\s+/i, "")}`); setPesan("PDF diunduh. Cek folder Unduhan."); }
    catch { setPesan("PDF gagal dibuat. Coba lagi, atau pakai Cetak di Daftar isi."); }
    setMembuat(false);
  }

  const beres = (teks: string) => { setLembar(null); setPesan(teks); router.refresh(); };
  const tombolUbah = (bagian: Bagian, label = "Ubah") => admin && <button className="kk-ubah" onClick={() => setLembar({ jenis: "ubah", bagian })}>{label}</button>;
  const isi = (t: string) => tebal(isiPenanda(t, k));

  const status = selesai ? "Sudah ditandatangani kedua pihak" : ttd.p1 ? "Menunggu tanda tangan penyewa" : ttd.p2 ? "Menunggu tanda tangan pemilik" : "Belum ada tanda tangan";

  function blok(b: Blok, i: number) {
    if (b.jenis === "p") return <p key={i}>{isi(b.teks)}</p>;
    if (b.jenis === "ul" || b.jenis === "ol") { const T = b.jenis; return <T key={i}>{b.butir.map((x, j) => <li key={j}>{isi(x)}</li>)}</T>; }
    if (b.jenis === "tabel") {
      const kepala = b.baris[0] ?? [], baris = b.baris.slice(1);
      return <table key={i}><thead><tr>{kepala.map((s, j) => <th key={j}>{isi(s)}</th>)}</tr></thead>
        <tbody>{baris.map((r, j) => <tr key={j}>{r.map((s, n) => <td key={n} data-l={kepala[n]}>{isi(s)}</td>)}</tr>)}</tbody></table>;
    }
    if (b.jenis !== "khusus") return null;
    if (b.nama === "bayar") return (
      <div key={i} className="kk-uang">
        <div><span>Harga {k.sewaBulan} bulan</span><b>{rupiah(h.harga)}</b></div>
        <div><span>Tanda jadi {k.dpPersen}%</span><b>{rupiah(h.dp)}</b></div>
        <div><span>Pelunasan {100 - k.dpPersen}%</span><b>{rupiah(h.pelunasan)}</b></div>
      </div>
    );
    if (b.nama === "jadwal") return (
      <ol key={i} className="kk-jadwal">
        {k.renovasiBulan > 0 && <li><b>Renovasi, {k.renovasiBulan} bulan</b><span>{tanggalIndo(h.awal)} sampai {tanggalIndo(h.akhirRenovasi)}</span><em>Tanpa biaya sewa</em></li>}
        <li><b>Masa sewa, {k.sewaBulan} bulan</b><span>{tanggalIndo(h.mulaiSewa)} sampai {tanggalIndo(h.akhirSewa)}</span><em>{rupiah(h.harga)}</em></li>
      </ol>
    );
    if (b.nama === "simulasi") return (
      <div key={i} className="kk-simulasi">
        <label>Coba hitung: jika pemilik membatalkan setelah ruko terpakai <b>{mundur} bulan</b>
          <input type="range" min={0} max={k.sewaBulan} value={mundur} onChange={(e) => setMundur(+e.target.value)} /></label>
        <p>Uang kembali (sewa sudah lunas): <b>{rupiah(h.harga - (h.harga / (k.sewaBulan || 1)) * mundur)}</b></p>
        <small>Alat bantu, bukan bagian dari perjanjian.</small>
      </div>
    );
    const d = k.denah;
    if (b.nama === "tabel_ruang") return (
      <table key={i}><thead><tr><th>Ruang</th><th>Ukuran (m)</th><th>Kondisi</th></tr></thead>
        <tbody>{d.ruang.filter((r) => !/^pintu/i.test(r.nama)).map((r, j) => <tr key={j}><td data-l="Ruang">{r.nama}</td><td data-l="Ukuran (m)">{ukuranRuang(r)}</td><td data-l="Kondisi">{r.kondisi || "-"}</td></tr>)}</tbody></table>
    );
    return (
      <figure key={i} className="kk-denah">
        <DenahGambar denah={d} />
        <figcaption>Skema tapal batas. Luas bangunan {angka(d.lebar)} × {angka(d.panjang)} m.</figcaption>
        <Denah3D denah={d} />
        <BilikSatuan denah={d} />
        {tombolUbah("denah", "Atur denah")}
        {d.foto && <img src={d.foto} alt="Foto atau sketsa denah asli" />}
        <dl>{([["Depan", d.depan], ["Belakang", d.belakang], ["Kiri", d.kiri], ["Kanan", d.kanan]] as const).map(([a, b2]) => <div key={a}><dt>{a}</dt><dd>{b2}</dd></div>)}</dl>
      </figure>
    );
  }

  const pihak = (p: Pihak, kode: "p1" | "p2", sebutan: string, bagian: "pihak1" | "pihak2") => (
    <article className={`kk-pihak ${saya === kode ? "saya" : ""}`}>
      <header><span>{LABEL[kode]} ({sebutan}){saya === kode ? <i className="kk-anda"> · Anda</i> : null}</span>{tombolUbah(bagian)}</header>
      <h3>{p.nama}</h3>
      <dl>{([["NIK", ttd[kode]?.nik || p.nik], ["Tempat, tanggal lahir", p.ttl], ["Pekerjaan", p.pekerjaan], ["Alamat", p.alamat], ["Telepon", p.telepon]] as const).map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b || "……………"}</dd></div>)}</dl>
    </article>
  );

  const kotakTtd = (p: Peran, nama: string) => {
    const t = ttd[p], boleh = admin ? p === "s1" || p === "s2" : p === peran;
    return (
      <div className={`kk-ttd ${t ? "sah" : ""}`}>
        <span>{LABEL[p]}</span>
        {t ? <><img src={t.gambar} alt={`Tanda tangan ${t.nama}`} /><b>{t.nama}</b><small>{waktu(t.waktu)}</small></>
          : <>{p === "p1" || p === "p2" ? <i>Tempel meterai di sini bila dicetak</i> : <i className="saksi" />}<b>{nama || "……………"}</b></>}
        {!t && boleh && <button className="kk-btn utama" onClick={() => setLembar({ jenis: "ttd", peran: p })}>{admin ? "Tanda tangan saksi" : "Tanda tangan sekarang"}</button>}
        {!t && !boleh && <small>Belum ditandatangani</small>}
        {t && boleh && !(selesai && (p === "p1" || p === "p2")) && (
          <button className="kk-batal" onClick={async () => { const g = await batalTtd(token, p); beres(g ?? "Tanda tangan dibatalkan."); }}>Batalkan tanda tangan</button>
        )}
      </div>
    );
  };

  const tautan = (tok: string) => `${typeof location === "undefined" ? "" : location.origin}/kontrak/${tok}`;

  return (
    <div className="kk-latar"><main className="kk">
      <div ref={garis} className="kk-garis" />
      <div className="kk-status">
        <span className="kk-peran">{admin ? "Pengelola" : saya === "p1" ? "Pemilik ruko" : "Penyewa"}</span>
        <ol aria-label={status}>
          <li className="on">Draf</li><li className={ttd.p1 ? "on" : ""}>Pemilik</li><li className={ttd.p2 ? "on" : ""}>Penyewa</li><li className={selesai ? "on" : ""}>Selesai</li>
        </ol>
        <p>{status}. Versi {versi}, diperbarui {waktu(data.diubah)}.</p>
      </div>

      <article className="kk-kertas" id="atas">
        <header className="kk-kop">
          <small>Nomor {k.nomor}</small>
          <h1>{k.judul}</h1>
          <p>{k.alamatObjek}</p>
          <ul><li>{k.sewaBulan} bulan sewa</li>{k.renovasiBulan > 0 && <li>+{k.renovasiBulan} bulan renovasi</li>}<li>{rupiah(h.harga)}</li></ul>
          {tombolUbah("data", "Ubah data utama")}
        </header>
        <p>Pada hari {h.hari}, tanggal {tanggalIndo(h.awal)}, di {k.kota}, yang bertanda tangan di bawah ini:</p>
        {pihak(k.pihak1, "p1", "Pemilik", "pihak1")}
        {pihak(k.pihak2, "p2", "Penyewa", "pihak2")}
        <p>{isi(k.pengantar)}</p>

        {k.pasal.map((ps, i) => (
          <section key={i} id={`pasal-${i + 1}`}>
            <header><span>Pasal {i + 1}</span><h2>{ps.judul}</h2>{tombolUbah(i)}</header>
            {uraiIsi(ps.isi).map(blok)}
          </section>
        ))}
        {admin && <button className="kk-btn tambah" onClick={() => setLembar({ jenis: "ubah", bagian: k.pasal.length })}>Tambah pasal</button>}

        <section id="tanda-tangan">
          <header><h2>Tanda Tangan</h2>{tombolUbah("lain", "Ubah saksi")}</header>
          <div className="kk-ttdgrid">{kotakTtd("p1", k.pihak1.nama)}{kotakTtd("p2", k.pihak2.nama)}{kotakTtd("s1", k.saksi1)}{kotakTtd("s2", k.saksi2)}</div>
          <p className="kk-kecil">Tanda tangan di layar ini adalah tanda tangan elektronik tidak tersertifikasi. Untuk pembuktian yang lebih kuat, cetak dokumen, tempel meterai Rp10.000, lalu tanda tangani basah.</p>
        </section>
        <section id="lampiran">
          <header><h2>Lampiran</h2>{tombolUbah("lain")}</header>
          <ol>{k.lampiran.split("\n").filter((x) => x.trim()).map((x, i) => <li key={i}>{x}</li>)}</ol>
        </section>
      </article>

      <nav className="kk-dok" aria-label="Menu dokumen">
        <button onClick={() => setLembar({ jenis: "isi" })}>Daftar isi</button>
        {saya && !ttd[saya]
          ? <button className="utama" onClick={() => setLembar({ jenis: "ttd", peran: saya })}>Tanda tangan</button>
          : admin ? <button className="utama" onClick={() => setLembar({ jenis: "bagikan" })}>Bagikan tautan</button>
          : <button className="utama" onClick={() => document.getElementById("tanda-tangan")?.scrollIntoView({ behavior: "smooth" })}>Lihat tanda tangan</button>}
        <button onClick={unduh} disabled={membuat}>{membuat ? "Membuat…" : "Unduh PDF"}</button>
      </nav>

      {lembar && (
        <div className="kk-tirai" onClick={(e) => e.target === e.currentTarget && setLembar(null)}>
          <div className="kk-lembar" role="dialog" aria-modal="true">
            <header>
              <h2>{lembar.jenis === "isi" ? "Daftar isi" : lembar.jenis === "bagikan" ? "Bagikan tautan" : lembar.jenis === "ttd" ? `Tanda tangan ${LABEL[lembar.peran]}` : lembar.bagian === "denah" ? "Atur denah" : "Ubah isi"}</h2>
              <button onClick={() => setLembar(null)}>Tutup</button>
            </header>
            {lembar.jenis === "isi" && (
              <ul className="kk-daftar">
                {[["atas", "Data para pihak"], ...k.pasal.map((p, i) => [`pasal-${i + 1}`, `Pasal ${i + 1}. ${p.judul}`]), ["tanda-tangan", "Tanda tangan"], ["lampiran", "Lampiran"]].map(([id, t]) => (
                  <li key={id}><a href={`#${id}`} onClick={() => setLembar(null)}>{t}</a></li>
                ))}
                <li><button className="kk-btn" onClick={() => { setLembar(null); setTimeout(() => window.print(), 100); }}>Cetak ke printer</button></li>
              </ul>
            )}
            {lembar.jenis === "bagikan" && kelola && ([["Pemilik ruko", kelola.p1, kelola.dilihatP1, k.pihak1], ["Penyewa", kelola.p2, kelola.dilihatP2, k.pihak2]] as const).map(([nama, tok, dilihat, p]) => (
              <div key={nama} className="kk-tautan">
                <b>{nama}: {p.nama}</b>
                <small>{dilihat ? `Sudah dibuka ${waktu(dilihat)}` : "Belum dibuka"}</small>
                <input readOnly value={tautan(tok)} onFocus={(e) => e.currentTarget.select()} aria-label={`Tautan ${nama}`} />
                <div>
                  <button className="kk-btn" onClick={() => navigator.clipboard.writeText(tautan(tok)).then(() => setPesan("Tautan disalin."), () => setPesan("Tekan lama pada tautan untuk menyalin."))}>Salin</button>
                  <a className="kk-btn utama" target="_blank" rel="noreferrer" href={`https://wa.me/${p.telepon.replace(/\D/g, "").replace(/^0/, "62")}?text=${encodeURIComponent(`Assalamu'alaikum ${p.nama}, berikut perjanjian sewa ruko untuk dibaca dan ditandatangani. Tautan ini khusus untuk Anda, mohon tidak diteruskan:\n${tautan(tok)}`)}`}>Kirim WhatsApp</a>
                </div>
              </div>
            ))}
            {lembar.jenis === "ttd" && (
              <TandaTangan perluNik={lembar.peran === "p1" || lembar.peran === "p2"}
                namaAwal={lembar.peran === "p1" ? k.pihak1.nama : lembar.peran === "p2" ? k.pihak2.nama : lembar.peran === "s1" ? k.saksi1 : k.saksi2}
                kirim={async (nama, nik, gambar) => { const g = await tandaTangan(token, versi, (lembar as { peran: Peran }).peran, nama, nik, gambar); if (!g) beres("Tanda tangan tersimpan."); return g; }} />
            )}
            {lembar.jenis === "ubah" && lembar.bagian === "denah" && (
              <DenahEditor awal={k.denah} jumlahTtd={jumlahTtd} simpan={async (denah) => { const g = await simpan(token, versi, { ...k, denah }); if (!g) beres("Denah tersimpan."); return g; }} />
            )}
            {lembar.jenis === "ubah" && lembar.bagian !== "denah" && (
              <Ubah konten={k} bagian={lembar.bagian} jumlahTtd={jumlahTtd}
                simpan={async (baru) => { const g = await simpan(token, versi, baru); if (!g) beres("Perubahan tersimpan."); return g; }} />
            )}
          </div>
        </div>
      )}
      {pesan && <div className="kk-toast" role="status">{pesan}</div>}
    </main></div>
  );
}

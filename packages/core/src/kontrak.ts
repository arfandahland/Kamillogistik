/** Kontrak sewa: hitungan uang, tanggal, dan teks yang mengisi penanda {…} di pasal. */

export type Pihak = { nama: string; nik: string; ttl: string; pekerjaan: string; alamat: string; telepon: string };
export type Pasal = { judul: string; isi: string };
/** x dari sisi kiri, y dari sisi belakang, l = lebar, p = panjang. Semua dalam meter. */
export type Titik = [number, number];
/** x,y = pojok kiri belakang kotak pembatas; l,p = lebar dan panjangnya. titik = sudut bentuk bebas, dihitung dari x,y. */
export type Ruang = { nama: string; x: number; y: number; l: number; p: number; kondisi: string; titik?: Titik[] };
export type Denah = { depan: string; belakang: string; kiri: string; kanan: string; lebar: number; panjang: number; ruang: Ruang[]; foto?: string };

export const angka = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 2 });

export const bulatCm = (n: number) => Math.round((Number(n) || 0) * 100) / 100;
const skalaTitik = (t: Titik[], fx: number, fy: number) => t.map(([x, y]): Titik => [bulatCm(x * fx), bulatCm(y * fy)]);
const bebas = (r: Pick<Ruang, "titik">) => (r.titik && r.titik.length >= 3 ? r.titik : null);

/** Titik sudut bilik dari pojoknya sendiri (bilik kotak = empat sudut). */
export const sudutBilik = (r: Pick<Ruang, "l" | "p" | "titik">): Titik[] => bebas(r) ?? [[0, 0], [r.l, 0], [r.l, r.p], [0, r.p]];
/** Titik sudut bilik pada denah bangunan. */
export const titikRuang = (r: Ruang): Titik[] => sudutBilik(r).map(([x, y]) => [r.x + x, r.y + y]);

const luasBertanda = (t: Titik[]) => t.reduce((a, [x, y], i) => { const [u, v] = t[(i + 1) % t.length]!; return a + x * v - u * y; }, 0) / 2;
export const luasRuang = (r: Pick<Ruang, "l" | "p" | "titik">) => bulatCm(Math.abs(luasBertanda(sudutBilik(r))));
export const arahPutar = (r: Pick<Ruang, "l" | "p" | "titik">) => (luasBertanda(sudutBilik(r)) < 0 ? -1 : 1);
/** Panjang tiap sisi, berurutan. */
export const sisiRuang = (r: Pick<Ruang, "l" | "p" | "titik">) => sudutBilik(r).map(([x, y], i, t) => { const [u, v] = t[(i + 1) % t.length]!; return bulatCm(Math.hypot(u - x, v - y)); });
export const ukuranRuang = (r: Ruang) => (bebas(r) ? `sisi ${sisiRuang(r).map(angka).join(" · ")}` : `${angka(r.l)} × ${angka(r.p)}`);

/** Titik di dalam bentuk yang paling jauh dari tepi, untuk menaruh nama atau nomor (pada bentuk L, tengah kotak bisa di luar). */
export function tengahRuang(r: Ruang): Titik {
  const t = titikRuang(r);
  if (!bebas(r)) return [r.x + r.l / 2, r.y + r.p / 2];
  let hasil: Titik = t[0]!, jauh = -1;
  for (let i = 1; i < 20; i++) for (let j = 1; j < 20; j++) {
    const x = r.x + (r.l * i) / 20, y = r.y + (r.p * j) / 20;
    let dalam = false, d = Infinity;
    t.forEach(([ax, ay], k) => {
      const [bx, by] = t[(k + 1) % t.length]!, dx = bx - ax, dy = by - ay;
      if (ay > y !== by > y && x < ax + (dx * (y - ay)) / dy) dalam = !dalam;
      const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      d = Math.min(d, Math.hypot(x - ax - u * dx, y - ay - u * dy));
    });
    if (dalam && d > jauh) { jauh = d; hasil = [x, y]; }
  }
  return hasil;
}

/** Pakai sudut baru (koordinat bangunan): pojok dan ukuran bilik dihitung ulang dari sudut-sudutnya. */
export function pakaiSudut(r: Ruang, sudut: Titik[]): Ruang {
  const xs = sudut.map((q) => q[0]), ys = sudut.map((q) => q[1]), x = bulatCm(Math.min(...xs)), y = bulatCm(Math.min(...ys));
  return { ...r, x, y, l: bulatCm(Math.max(...xs) - x), p: bulatCm(Math.max(...ys) - y), titik: sudut.map(([a, b]) => [bulatCm(a - x), bulatCm(b - y)]) };
}

/** Bilik yang ujungnya melewati batas bangunan pada arah itu. */
export const melewati = (ruang: Ruang[], kunci: "lebar" | "panjang", batas: number) => ruang.filter((r) => bulatCm(kunci === "lebar" ? r.x + r.l : r.y + r.p) > batas);
/** Potong bagian bilik yang melewati batas; bilik yang seluruhnya di luar digeser masuk. */
export function potongRuang(r: Ruang, kunci: "lebar" | "panjang", batas: number): Ruang {
  const [pos, uk, sumbu] = kunci === "lebar" ? (["x", "l", 0] as const) : (["y", "p", 1] as const);
  if (bulatCm(r[pos] + r[uk]) <= batas) return r;
  if (r[pos] > batas - 0.5) {
    const muat = Math.min(r[uk], batas);
    return { ...ubahUkuran(r, uk, muat), [pos]: bulatCm(batas - muat) };
  }
  if (!bebas(r)) return { ...r, [uk]: bulatCm(batas - r[pos]) };
  return pakaiSudut(r, titikRuang(r).map((q): Titik => (sumbu === 0 ? [Math.min(q[0], batas), q[1]] : [q[0], Math.min(q[1], batas)])));
}

/** Bentuk siap pakai, digambar dalam kotak 1 × 1. */
export const BENTUK: Record<string, Titik[]> = {
  "L": [[0, 0], [0.5, 0], [0.5, 0.5], [1, 0.5], [1, 1], [0, 1]],
  "T": [[0, 0], [1, 0], [1, 0.4], [0.7, 0.4], [0.7, 1], [0.3, 1], [0.3, 0.4], [0, 0.4]],
  "U": [[0, 0], [0.3, 0], [0.3, 0.6], [0.7, 0.6], [0.7, 0], [1, 0], [1, 1], [0, 1]],
  "Miring": [[0.25, 0], [1, 0], [0.75, 1], [0, 1]],
  "Sudut potong": [[0, 0], [0.65, 0], [1, 0.35], [1, 1], [0, 1]],
  "Segitiga": [[0, 0], [1, 1], [0, 1]],
  "Lengkung": [[0, 1], [0, 0.5], [0.04, 0.31], [0.15, 0.15], [0.31, 0.04], [0.5, 0], [0.69, 0.04], [0.85, 0.15], [0.96, 0.31], [1, 0.5], [1, 1]],
};
export function beriBentuk(r: Ruang, nama: string): Ruang {
  const b = BENTUK[nama];
  if (!b) { const { titik: _, ...kotak } = r; return kotak; }
  return { ...r, titik: skalaTitik(b, r.l, r.p) };
}
/** Putar 90° (lebar dan panjang bertukar) atau cerminkan kiri-kanan. */
export const putarRuang = (r: Ruang): Ruang => ({ ...r, l: r.p, p: r.l, ...(bebas(r) ? { titik: r.titik!.map(([x, y]): Titik => [bulatCm(r.p - y), x]) } : {}) });
export const cerminRuang = (r: Ruang): Ruang => (bebas(r) ? { ...r, titik: r.titik!.map(([x, y]): Titik => [bulatCm(r.l - x), y]) } : r);
/** Ubah lebar atau panjang; bentuk bebas ikut diregangkan. */
export function ubahUkuran(r: Ruang, kunci: "l" | "p", n: number): Ruang {
  const baru = bulatCm(n), f = baru / (r[kunci] || 1);
  return { ...r, [kunci]: baru, ...(bebas(r) ? { titik: skalaTitik(r.titik!, kunci === "l" ? f : 1, kunci === "p" ? f : 1) } : {}) };
}

/** Jaga ruang tetap di dalam bangunan. Ukuran bebas, teliti sampai sentimeter. */
export function rapikanRuang(r: Ruang, lebar: number, panjang: number): Ruang {
  const l = Math.min(Math.max(0.1, bulatCm(r.l)), lebar), p = Math.min(Math.max(0.1, bulatCm(r.p)), panjang);
  const titik = r.titik && (l !== r.l || p !== r.p) ? skalaTitik(r.titik, l / (r.l || 1), p / (r.p || 1)) : r.titik;
  return { ...r, ...(titik ? { titik } : {}), l, p, x: Math.min(Math.max(0, bulatCm(r.x)), bulatCm(lebar - l)), y: Math.min(Math.max(0, bulatCm(r.y)), bulatCm(panjang - p)) };
}
export type IsiKontrak = {
  nomor: string; judul: string; alamatObjek: string; kota: string;
  tanggal: string; // YYYY-MM-DD, tanggal tanda tangan sekaligus awal renovasi
  harga: number; dpPersen: number; renovasiBulan: number; sewaBulan: number;
  rekening: string; meter: string;
  pihak1: Pihak; pihak2: Pihak; saksi1: string; saksi2: string;
  pengantar: string; denah: Denah; pasal: Pasal[]; lampiran: string;
};

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const urai = (iso: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso); return m ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))) : null; };
/** Tambah bulan; tanggal yang tidak ada (mis. 31 Februari) menjadi akhir bulan. */
function tambahBulan(d: Date, n: number) {
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + n;
  const akhir = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), akhir)));
}
const kurangHari = (d: Date) => new Date(d.getTime() - 86_400_000);
export const tanggalIndo = (d: Date | null) => (d ? `${d.getUTCDate()} ${BULAN[d.getUTCMonth()]!} ${d.getUTCFullYear()}` : "……………");
export const rupiah = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;

const SATUAN = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
export function terbilang(n: number): string {
  n = Math.floor(n);
  if (n <= 0) return "nol";
  const t = (x: number): string => {
    if (x < 12) return SATUAN[x]!;
    if (x < 20) return `${t(x - 10)} belas`;
    if (x < 100) return `${t(Math.floor(x / 10))} puluh ${t(x % 10)}`;
    if (x < 200) return `seratus ${t(x - 100)}`;
    if (x < 1000) return `${t(Math.floor(x / 100))} ratus ${t(x % 100)}`;
    if (x < 2000) return `seribu ${t(x - 1000)}`;
    if (x < 1e6) return `${t(Math.floor(x / 1e3))} ribu ${t(x % 1e3)}`;
    if (x < 1e9) return `${t(Math.floor(x / 1e6))} juta ${t(x % 1e6)}`;
    if (x < 1e12) return `${t(Math.floor(x / 1e9))} miliar ${t(x % 1e9)}`;
    return `${t(Math.floor(x / 1e12))} triliun ${t(x % 1e12)}`;
  };
  return t(n).replace(/\s+/g, " ").trim();
}

export function hitungKontrak(k: IsiKontrak) {
  const harga = Math.max(0, Math.round(k.harga || 0));
  const dp = Math.round((harga * Math.min(100, Math.max(0, k.dpPersen || 0))) / 100);
  const awal = urai(k.tanggal);
  const mulaiSewa = awal ? tambahBulan(awal, k.renovasiBulan) : null;
  const akhirRenovasi = mulaiSewa && k.renovasiBulan > 0 ? kurangHari(mulaiSewa) : null;
  const akhirSewa = mulaiSewa ? kurangHari(tambahBulan(mulaiSewa, k.sewaBulan)) : null;
  return { harga, dp, pelunasan: harga - dp, perBulan: k.sewaBulan > 0 ? Math.round(harga / k.sewaBulan) : 0, awal, akhirRenovasi, mulaiSewa, akhirSewa,
    hari: awal ? HARI[awal.getUTCDay()]! : "……" };
}

export function isiPenanda(teks: string, k: IsiKontrak): string {
  const h = hitungKontrak(k), titik = "……………";
  const nilai: Record<string, string> = {
    harga: rupiah(h.harga), terbilang: `${terbilang(h.harga)} rupiah`, dp: rupiah(h.dp), dp_persen: `${k.dpPersen}%`,
    pelunasan: rupiah(h.pelunasan), pelunasan_persen: `${100 - k.dpPersen}%`, per_bulan: rupiah(h.perBulan),
    mulai_renovasi: tanggalIndo(h.awal), akhir_renovasi: tanggalIndo(h.akhirRenovasi), mulai_sewa: tanggalIndo(h.mulaiSewa), akhir_sewa: tanggalIndo(h.akhirSewa),
    renovasi_bulan: String(k.renovasiBulan), sewa_bulan: String(k.sewaBulan), total_bulan: String(k.renovasiBulan + k.sewaBulan),
    rekening: k.rekening.trim() || titik, meter: k.meter.trim() || titik,
    ukuran_bangunan: k.denah ? `${angka(k.denah.lebar)} × ${angka(k.denah.panjang)} m (${angka(k.denah.lebar * k.denah.panjang)} m²)` : titik,
  };
  return teks.replace(/\{([a-z_]+)\}/g, (utuh, nama) => nilai[nama] ?? utuh);
}

export type Blok =
  | { jenis: "p"; teks: string } | { jenis: "ul" | "ol"; butir: string[] } | { jenis: "tabel"; baris: string[][] } | { jenis: "khusus"; nama: string };

/** Teks pasal yang mudah diketik: "- " butir, "1. " nomor, "| a | b |" tabel, {denah} {tabel_ruang} {jadwal} {bayar} {simulasi} di baris sendiri. */
export function uraiIsi(teks: string): Blok[] {
  const out: Blok[] = [];
  for (const mentah of teks.split("\n")) {
    const b = mentah.trim(), akhir = out[out.length - 1];
    if (!b) continue;
    const khusus = /^\{(denah|tabel_ruang|jadwal|bayar|simulasi)\}$/.exec(b)?.[1];
    if (khusus) out.push({ jenis: "khusus", nama: khusus });
    else if (b.startsWith("|")) {
      const sel: string[] = b.replace(/^\||\|$/g, "").split("|").map((s) => s.trim());
      if (akhir?.jenis === "tabel") akhir.baris.push(sel); else out.push({ jenis: "tabel", baris: [sel] });
    } else if (/^(-|\d+\.)\s+/.test(b)) {
      const jenis = b.startsWith("-") ? "ul" : "ol", isi = b.replace(/^(-|\d+\.)\s+/, "");
      if (akhir?.jenis === jenis) akhir.butir.push(isi); else out.push({ jenis, butir: [isi] });
    } else out.push({ jenis: "p", teks: b });
  }
  return out;
}

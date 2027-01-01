/** Kontrak sewa: hitungan uang, tanggal, dan teks yang mengisi penanda {…} di pasal. */

export type Pihak = { nama: string; nik: string; ttl: string; pekerjaan: string; alamat: string; telepon: string };
export type Pasal = { judul: string; isi: string };
/** x dari sisi kiri, y dari sisi belakang, l = lebar, p = panjang. Semua dalam meter. */
export type Ruang = { nama: string; x: number; y: number; l: number; p: number; kondisi: string };
export type Denah = { depan: string; belakang: string; kiri: string; kanan: string; lebar: number; panjang: number; ruang: Ruang[]; foto?: string };

export const angka = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 2 });

export const bulatCm = (n: number) => Math.round((Number(n) || 0) * 100) / 100;
/** Jaga ruang tetap di dalam bangunan. Ukuran bebas, teliti sampai sentimeter. */
export function rapikanRuang(r: Ruang, lebar: number, panjang: number): Ruang {
  const l = Math.min(Math.max(0.1, bulatCm(r.l)), lebar), p = Math.min(Math.max(0.1, bulatCm(r.p)), panjang);
  return { ...r, l, p, x: Math.min(Math.max(0, bulatCm(r.x)), bulatCm(lebar - l)), y: Math.min(Math.max(0, bulatCm(r.y)), bulatCm(panjang - p)) };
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

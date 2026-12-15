/** Cetak langsung ke printer thermal Bluetooth (BLE) dari browser, tanpa aplikasi perantara.
 *  Dokumen dijadikan gambar hitam-putih lalu dikirim sebagai perintah ESC/POS (printer struk 58/80 mm)
 *  atau TSPL (printer label 10x15). Memakai Web Bluetooth: hanya Chrome/Edge/Brave (Brave perlu bendera). Hanya dipakai di browser. */

export type KertasBt = "58" | "80" | "76e" | "76t" | "label";
export const KERTAS_BT: Record<KertasBt, { nama: string; ket: string; dot: number; bahasa: "escpos" | "tspl"; tinggi?: number; mm?: [number, number] }> = {
  "58": { nama: "Printer struk 58 mm", ket: "Paling umum, portabel", dot: 384, bahasa: "escpos" },
  "80": { nama: "Printer struk 80 mm", ket: "Lebih lebar (Kassen MT300VL)", dot: 576, bahasa: "escpos" },
  "76e": { nama: "Label 76 × 100 mm (ESC/POS)", ket: "Coba ini dulu", dot: 576, tinggi: 800, bahasa: "escpos", mm: [76, 100] },
  "76t": { nama: "Label 76 × 100 mm (TSPL)", ket: "Bila ESC/POS tidak jalan", dot: 576, tinggi: 800, bahasa: "tspl", mm: [76, 100] },
  label: { nama: "Printer label 10 × 15 cm", ket: "Bahasa TSPL (Xprinter, dll)", dot: 800, bahasa: "tspl" },
};

// Layanan GATT yang umum dipakai printer thermal murah. Harus diumumkan agar boleh dibaca setelah dipilih.
const LAYANAN: (string | number)[] = [
  0x18f0, 0xff00, 0xff12, 0xffe0, 0xffe5, 0xfee7, 0xae00, 0xae30, 0xfff0, 0x1101, 0x1800, 0x1801,
  "000018f0-0000-1000-8000-00805f9b34fb",
  "e7810a71-73ae-499d-8c15-faa9aef0c3f2",
  "49535343-fe7d-4ae5-8fa9-9fafd205e455",
  "0000ff00-0000-1000-8000-00805f9b34fb",
  "0000ffe0-0000-1000-8000-00805f9b34fb",
  "bef8d6c9-9c21-4c9e-b632-bd58c1009f9f",
];

type BtChar = { writeValueWithoutResponse?: (d: Uint8Array) => Promise<void>; writeValueWithResponse?: (d: Uint8Array) => Promise<void>; writeValue: (d: Uint8Array) => Promise<void>; properties: { write: boolean; writeWithoutResponse: boolean } };
type BtServer = { connected: boolean; connect: () => Promise<BtServer>; disconnect: () => void; getPrimaryServices: () => Promise<BtLayanan[]>; getPrimaryService: (u: string | number) => Promise<BtLayanan> };
type BtLayanan = { getCharacteristics: () => Promise<BtChar[]> };
type BtDev = { id: string; name?: string; gatt?: BtServer; addEventListener: (e: string, f: () => void) => void };
type BtApi = { requestDevice: (o: unknown) => Promise<BtDev>; getDevices?: () => Promise<BtDev[]> };
const bt = (): BtApi | undefined => (typeof navigator === "undefined" ? undefined : (navigator as unknown as { bluetooth?: BtApi }).bluetooth);

export const btDidukung = () => !!bt();

let dev: BtDev | null = null;
let tulis: BtChar | null = null;
const KEY = "kamil.bt.id";
const ingat = (id?: string) => { try { if (id) localStorage.setItem(KEY, id); } catch { /* abaikan */ } };
const ingatId = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

export const namaPrinter = () => dev?.name ?? null;
export const tersambung = () => !!(dev?.gatt?.connected && tulis);

const tunggu = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Daftar layanan. Beberapa HP Android gagal memakai getPrimaryServices() (sambungan putus saat mencari);
 *  menanyakan layanan satu per satu lewat UUID yang umum jauh lebih tahan banting. */
async function ambilLayanan(server: BtServer, perUuid: boolean): Promise<BtLayanan[]> {
  if (!perUuid) return server.getPrimaryServices();
  const hasil: BtLayanan[] = [];
  for (const u of LAYANAN) {
    if (u === 0x1800 || u === 0x1801) continue;
    try { hasil.push(await server.getPrimaryService(u)); } catch (e) {
      if (!server.connected) throw e;
    }
  }
  return hasil;
}

/** Sambung + cari jalur tulis. Android sering putus sesaat setelah connect: ulangi sampai 4 kali. */
async function cariTulis(d: BtDev): Promise<BtChar> {
  let dapat: BtChar | null = null;
  let galatTerakhir: unknown = null;
  for (let coba = 0; coba < 5 && !dapat; coba++) {
    try {
      if (coba > 0) { try { d.gatt?.disconnect(); } catch { /* abaikan */ } await tunggu(600 * coba); }
      const server = d.gatt!.connected ? d.gatt! : await d.gatt!.connect();
      await tunggu(coba === 0 ? 400 : 700);
      for (const s of await ambilLayanan(server, coba % 2 === 1)) {
        for (const c of await s.getCharacteristics()) {
          if (c.properties.writeWithoutResponse || c.properties.write) {
            // Utamakan yang tanpa balasan (lebih cepat), tetapi apa pun yang bisa ditulis dipakai.
            if (!dapat || (c.properties.writeWithoutResponse && !dapat.properties.writeWithoutResponse)) dapat = c;
          }
        }
      }
      if (dapat) break;
      if (d.gatt?.connected) break; // tersambung tetapi memang tanpa jalur tulis: tidak perlu ulang
    } catch (e) { galatTerakhir = e; }
  }
  if (!dapat && galatTerakhir) {
    const m = galatTerakhir instanceof Error ? `${galatTerakhir.name}: ${galatTerakhir.message}` : String(galatTerakhir);
    throw new Error(`GATT gagal (${d.name || "printer"}) [${m}]`);
  }
  if (!dapat) throw new Error("Printer ini tidak punya jalur tulis Bluetooth LE. Kemungkinan printer Bluetooth klasik: pakai aplikasi perantara.");
  return dapat;
}

/** Sambungkan ke printer. `pilihBaru` memaksa jendela pilih perangkat. */
export async function sambung(pilihBaru = false): Promise<string> {
  const api = bt();
  if (!api) throw new Error("TIDAK_DIDUKUNG");
  if (tersambung() && !pilihBaru) return dev!.name || "Printer";
  if (!pilihBaru && dev) { try { pasangLepas(dev); tulis = await cariTulis(dev); return dev.name || "Printer"; } catch { /* pilih ulang */ } }
  if (!pilihBaru && api.getDevices) {
    try {
      const id = ingatId();
      const d = (await api.getDevices()).find((x) => x.id === id);
      if (d) { dev = d; pasangLepas(d); tulis = await cariTulis(d); return d.name || "Printer"; }
    } catch { /* lanjut ke jendela pilih */ }
  }
  if (pilihBaru && dev?.gatt?.connected) dev.gatt.disconnect();
  const d = await api.requestDevice({ acceptAllDevices: true, optionalServices: LAYANAN });
  dev = d; ingat(d.id); pasangLepas(d);
  tulis = await cariTulis(d);
  return d.name || "Printer";
}
const dipasang = new WeakSet<object>();
const pasangLepas = (d: BtDev) => { if (dipasang.has(d)) return; dipasang.add(d); d.addEventListener("gattserverdisconnected", () => { tulis = null; }); };
export function putus() { try { dev?.gatt?.disconnect(); } catch { /* abaikan */ } tulis = null; }

async function kirim(data: Uint8Array) {
  if (!tulis) throw new Error("Printer belum tersambung");
  const tanpa = tulis.properties.writeWithoutResponse;
  const potong = tanpa ? 120 : 180;
  for (let i = 0; i < data.length; i += potong) {
    const bagian = data.subarray(i, i + potong);
    if (tanpa && tulis.writeValueWithoutResponse) { await tulis.writeValueWithoutResponse(bagian); await new Promise((r) => setTimeout(r, 18)); }
    else if (tulis.writeValueWithResponse) await tulis.writeValueWithResponse(bagian);
    else await tulis.writeValue(bagian);
  }
}

/** Gambar → bit hitam-putih (1 = hitam). Ambang agak condong ke hitam agar goresan tipis tidak putus. */
export function jadiBit(cv: HTMLCanvasElement, lebar: number): { bit: Uint8Array; bytesPerBaris: number; tinggi: number } {
  const w = Math.ceil(lebar / 8) * 8;
  const h = Math.max(1, Math.round(cv.height * (lebar / cv.width)));
  const k = document.createElement("canvas"); k.width = w; k.height = h;
  const g = k.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(cv, 0, 0, lebar, h);
  const px = g.getImageData(0, 0, w, h).data;
  const bpb = w / 8, bit = new Uint8Array(bpb * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < lebar; x++) {
    const o = (y * w + x) * 4;
    const gelap = (px[o]! * 0.3 + px[o + 1]! * 0.59 + px[o + 2]! * 0.11) < 190 && px[o + 3]! > 30;
    if (gelap) bit[y * bpb + (x >> 3)]! |= 0x80 >> (x & 7);
  }
  return { bit, bytesPerBaris: bpb, tinggi: h };
}

/** Perkecil bertahap (maks. setengah tiap langkah) supaya hasilnya halus, bukan bergerigi. */
function turun(src: HTMLCanvasElement, w: number, h: number): HTMLCanvasElement {
  let cur = src;
  while (cur.width / 2 > w) {
    const n = document.createElement("canvas"); n.width = Math.ceil(cur.width / 2); n.height = Math.ceil(cur.height / 2);
    const g = n.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(cur, 0, 0, n.width, n.height); cur = n;
  }
  const out = document.createElement("canvas"); out.width = w; out.height = h;
  const g = out.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = "high"; g.drawImage(cur, 0, 0, w, h);
  return out;
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const SEL_KODE = '[role="img"][aria-label^="QR"] svg, [role="img"][aria-label^="Barcode"] svg, .abs-qr-kotak svg';

/** Barcode dan QR digambar langsung per titik dengan lebar modul BULAT (1, 2, 3 titik, dst.) agar batangnya tegas dan terbaca pemindai. */
function gambarKode(g: CanvasRenderingContext2D, svg: SVGSVGElement, kotak: { x: number; y: number; w: number; h: number }, ox: number, oy: number, s: number) {
  const vb = svg.viewBox.baseVal; if (!vb || !vb.width) return;
  const paths = Array.from(svg.querySelectorAll("path")); if (!paths.length) return;
  const angka = paths.flatMap((p) => (p.getAttribute("d") ?? "").match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter((n) => n > 0 && Number.isInteger(n));
  const u = angka.reduce(gcd, 0) || 1;
  const M = Math.max(1, Math.round(vb.width / u));
  const m = Math.max(1, Math.floor((kotak.w * s) / M + 0.02));
  const lebar = M * m;
  const qr = Math.abs(vb.width - vb.height) < 1;
  const tinggi = qr ? lebar : Math.max(8, Math.round(kotak.h * s));
  const kiri = Math.round(ox + kotak.x * s + (kotak.w * s - lebar) / 2);
  const atas = Math.round(oy + kotak.y * s + (qr ? (kotak.h * s - tinggi) / 2 : 0));
  g.save();
  g.fillStyle = "#fff"; g.fillRect(kiri - 2, atas - 2, lebar + 4, tinggi + 4);
  g.setTransform(lebar / vb.width, 0, 0, tinggi / vb.height, kiri, atas);
  g.fillStyle = "#000"; g.strokeStyle = "#000";
  for (const p of paths) {
    const path = new Path2D(p.getAttribute("d") ?? "");
    if (p.getAttribute("stroke")) { g.lineWidth = Number(p.getAttribute("stroke-width") ?? 1); g.lineCap = "butt"; g.stroke(path); } else g.fill(path);
  }
  g.restore();
}

const gabung = (...p: Uint8Array[]) => { const o = new Uint8Array(p.reduce((a, b) => a + b.length, 0)); let i = 0; for (const x of p) { o.set(x, i); i += x.length; } return o; };
const teks = (s: string) => new TextEncoder().encode(s);

/** Penyetelan label (disimpan per perangkat): tinggi gambar dan panjang satu label termasuk celah, dalam mm. */
export type Kalibrasi = { tinggi: number; pitch: number; sisi: number; geser: number };
const KAL = "kamil.bt.kal";
export const KALIBRASI_AWAL: Kalibrasi = { tinggi: 92, pitch: 103, sisi: 2, geser: 0 };
export function bacaKalibrasi(): Kalibrasi {
  try { const j = JSON.parse(localStorage.getItem(KAL) ?? "null") as Partial<Kalibrasi> | null; if (j && j.tinggi && j.pitch) return { tinggi: Math.min(120, Math.max(40, j.tinggi)), pitch: Math.min(160, Math.max(40, j.pitch)), sisi: Math.min(15, Math.max(0, Number(j.sisi ?? 2))), geser: Math.min(15, Math.max(-15, Number(j.geser ?? 0))) }; } catch { /* abaikan */ }
  return { ...KALIBRASI_AWAL };
}
export function simpanKalibrasi(k: Kalibrasi) { try { localStorage.setItem(KAL, JSON.stringify(k)); } catch { /* abaikan */ } }

export function perintahEscPos(b: { bit: Uint8Array; bytesPerBaris: number; tinggi: number }, majuDot = 0): Uint8Array {
  const out: Uint8Array[] = [new Uint8Array([0x1b, 0x40])]; // reset
  for (let y = 0; y < b.tinggi; y += 120) {
    const n = Math.min(120, b.tinggi - y);
    out.push(new Uint8Array([0x1d, 0x76, 0x30, 0, b.bytesPerBaris & 255, b.bytesPerBaris >> 8, n & 255, n >> 8]), b.bit.subarray(y * b.bytesPerBaris, (y + n) * b.bytesPerBaris));
  }
  if (majuDot > 0) { for (let sisa = majuDot; sisa > 0; sisa -= 200) out.push(new Uint8Array([0x1b, 0x4a, Math.min(200, sisa)])); } // ESC J: maju ke label berikutnya
  else out.push(new Uint8Array([0x1b, 0x64, 3])); // maju 3 baris agar bisa disobek
  return gabung(...out);
}

export function perintahTspl(b: { bit: Uint8Array; bytesPerBaris: number; tinggi: number }, lebarMm: number, tinggiMmTetap?: number): Uint8Array {
  const inv = new Uint8Array(b.bit.length); for (let i = 0; i < inv.length; i++) inv[i] = ~b.bit[i]! & 255; // TSPL: 0 = titik hitam
  const tinggiMm = tinggiMmTetap ?? Math.ceil(b.tinggi / 8);
  return gabung(teks(`SIZE ${lebarMm} mm,${tinggiMm} mm\r\nGAP 3 mm,0 mm\r\nDIRECTION 0\r\nCLS\r\nBITMAP 0,0,${b.bytesPerBaris},${b.tinggi},0,`), inv, teks("\r\nPRINT 1,1\r\n"));
}

/** Ubah elemen HTML jadi data siap kirim untuk jenis kertas yang dipilih. Teks digambar di resolusi tinggi lalu dikecilkan halus;
 *  barcode/QR digambar ulang dengan modul bulat. Dokumen lebar (A4) ditata ulang selebar kertas agar hurufnya tetap besar. */
export async function siapkan(el: HTMLElement, kertas: KertasBt) {
  const { toCanvas } = await import("html-to-image");
  const k = KERTAS_BT[kertas];
  const lebarAsli = el.offsetWidth || 400;
  const tetap = !!k.tinggi && el.classList.contains("lbl"); // kertas ukuran tetap hanya untuk label; dokumen dicetak memanjang
  const tataUlang = !tetap && !el.classList.contains("lbl"); // semua dokumen ditata ulang selebar kertas, sama di HP maupun komputer
  let node = el, wrap: HTMLElement | null = null;
  if (tataUlang) {
    wrap = document.createElement("div");
    wrap.style.cssText = `position:fixed;left:-20000px;top:0;width:${Math.round(k.dot / 1.4)}px;background:#fff;`;
    const c = el.cloneNode(true) as HTMLElement;
    c.style.cssText += ";width:100%;max-width:none;margin:0;box-shadow:none;border:0;padding:4px;";
    c.querySelectorAll(".noprint").forEach((n) => n.remove());
    wrap.appendChild(c); document.body.appendChild(wrap); node = c;
    // Tabel yang lebih lebar dari kertas: lebarkan tata letaknya sampai muat utuh (huruf mengecil sedikit, tetapi tidak ada kolom terpotong).
    await Promise.all(Array.from(c.querySelectorAll("img")).map((im) => (im.complete && im.naturalWidth ? Promise.resolve() : im.decode().catch(() => undefined)))); // tinggi gambar harus pasti sebelum mengukur
    c.querySelectorAll<HTMLElement>("*").forEach((n) => { const o = getComputedStyle(n).overflowX; if (o === "auto" || o === "scroll" || o === "hidden") n.style.overflow = "visible"; });
    const w = wrap;
    for (let i = 0; i < 4; i++) {
      let perlu = c.scrollWidth;
      c.querySelectorAll<HTMLElement>("*").forEach((n) => { const lebih = n.scrollWidth - n.clientWidth; if (lebih > 1) perlu = Math.max(perlu, w.offsetWidth + lebih); });
      if (perlu <= w.offsetWidth + 1) break;
      w.style.width = `${perlu + 8}px`;
    }
  }
  const lw = node.offsetWidth || lebarAsli, lh = node.offsetHeight || 1;
  const sk = lw > 0 ? node.getBoundingClientRect().width / lw : 1; // pratinjau bisa diperkecil transform
  const kal = bacaKalibrasi();
  const tinggiDot = tetap ? Math.round(kal.tinggi * 8) : 0; // gambar label dibuat lebih pendek dari label fisik agar ujung bawah tidak terpotong
  const s = tetap ? Math.min((k.dot - 16 * kal.sisi) / lw, tinggiDot / lh) : k.dot / lw;
  const base = node.getBoundingClientRect();
  const svgs = Array.from(node.querySelectorAll<SVGSVGElement>(SEL_KODE));
  const kotak = svgs.map((v) => { const r = v.getBoundingClientRect(); return { x: (r.left - base.left) / sk, y: (r.top - base.top) / sk, w: r.width / sk, h: r.height / sk }; });
  svgs.forEach((v) => { v.style.visibility = "hidden"; });
  let cv: HTMLCanvasElement;
  try {
    cv = await toCanvas(node, { pixelRatio: Math.min(4, Math.max(1, Math.ceil(s * 2))), backgroundColor: "#ffffff", cacheBust: true, filter: (n) => !(n instanceof HTMLElement && n.classList.contains("noprint")) });
  } finally { svgs.forEach((v) => { v.style.visibility = ""; }); wrap?.remove(); }
  const wd = Math.round(lw * s), hd = Math.round(lh * s);
  const H = tetap ? tinggiDot : hd;
  const out = document.createElement("canvas"); out.width = k.dot; out.height = H;
  const g = out.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, k.dot, H);
  const ox = Math.max(0, Math.min(k.dot - wd, Math.round((k.dot - wd) / 2 + (tetap ? kal.geser * 8 : 0)))), oy = tetap ? Math.round((tinggiDot - hd) / 2) : 0;
  g.drawImage(turun(cv, wd, hd), ox, oy);
  svgs.forEach((v, i) => gambarKode(g, v, kotak[i]!, ox, oy, s));
  const bit = jadiBit(out, k.dot);
  return { bit, data: k.bahasa === "tspl" ? perintahTspl(bit, k.mm?.[0] ?? 100, tetap ? k.mm?.[1] : undefined) : perintahEscPos(bit, tetap ? Math.max(0, Math.round((kal.pitch - kal.tinggi) * 8)) : 0) };
}

export async function cetakBt(els: HTMLElement[], kertas: KertasBt, kemajuan?: (i: number, n: number) => void) {
  // 1) Gambar dulu semua label (lama, beberapa detik); sambungan baru dibuka setelah siap,
  //    supaya printer tidak putus sendiri karena menunggu.
  const pekerjaan: Uint8Array[] = [];
  for (let i = 0; i < els.length; i++) pekerjaan.push((await siapkan(els[i]!, kertas)).data);
  // 2) Sambung lalu kirim; bila putus di tengah, sambung ulang dan kirim ulang label itu.
  await sambung();
  try {
    for (let i = 0; i < pekerjaan.length; i++) {
      kemajuan?.(i + 1, pekerjaan.length);
      try { await kirim(pekerjaan[i]!); }
      catch {
        tulis = null; await tunggu(500); await sambung();
        await kirim(pekerjaan[i]!);
      }
      if (i < pekerjaan.length - 1) await tunggu(400);
    }
    await tunggu(500);
  } finally {
    // 3) Lepas sambungan: printer Bluetooth hanya melayani satu perangkat; dengan dilepas, HP/komputer lain bisa langsung memakainya.
    putus();
  }
}

/** Uji sambungan langkah demi langkah. Hasilnya daftar baris yang bisa difoto/dikirim untuk mencari penyebab. */
export async function diagnosa(kemajuan: (baris: string[]) => void): Promise<string[]> {
  const log: string[] = [];
  const cat = (t: string) => { log.push(t); kemajuan([...log]); };
  const api = bt();
  if (!api) { cat("1. Browser: Web Bluetooth TIDAK tersedia (pakai Chrome/Edge/Brave Android, aktifkan bendera di Brave)."); return log; }
  cat("1. Browser: Web Bluetooth tersedia.");
  let d: BtDev;
  try { d = await api.requestDevice({ acceptAllDevices: true, optionalServices: LAYANAN }); }
  catch (e) { cat(`2. Pilih perangkat: GAGAL [${e instanceof Error ? e.name + ": " + e.message : e}]`); return log; }
  cat(`2. Perangkat dipilih: "${d.name || "(tanpa nama)"}".`);
  let server: BtServer | null = null;
  for (let i = 1; i <= 3 && !server; i++) {
    try { server = await d.gatt!.connect(); cat(`3. Connect GATT percobaan ${i}: OK.`); }
    catch (e) { cat(`3. Connect GATT percobaan ${i}: GAGAL [${e instanceof Error ? e.name + ": " + e.message : e}]`); await tunggu(800); }
  }
  if (!server) { cat("=> Printer menolak sambungan BLE. Kemungkinan: printer sedang dipakai perangkat/aplikasi lain, atau yang dipilih adalah mode Bluetooth klasik."); return log; }
  await tunggu(300);
  let dapat: BtChar | null = null;
  try {
    let layanan: BtLayanan[];
    try { layanan = await ambilLayanan(server, false); }
    catch (e) {
      cat(`4a. Baca semua layanan gagal [${e instanceof Error ? e.message.slice(0, 60) : e}]; coba satu per satu…`);
      if (!server.connected) { server = await d.gatt!.connect(); await tunggu(700); }
      layanan = await ambilLayanan(server, true);
    }
    cat(`4. Layanan ditemukan: ${layanan.length}.`);
    for (const sv of layanan) {
      const u = (sv as unknown as { uuid?: string }).uuid ?? "?";
      for (const c of await sv.getCharacteristics()) {
        const cu = (c as unknown as { uuid?: string }).uuid ?? "?";
        const cp = c.properties;
        cat(`   - ${u.slice(0, 8)} / ${cu.slice(0, 8)} tulis=${cp.write ? "ya" : "tidak"} tulis-cepat=${cp.writeWithoutResponse ? "ya" : "tidak"}`);
        if ((cp.write || cp.writeWithoutResponse) && !dapat) dapat = c;
      }
    }
  } catch (e) { cat(`4. Baca layanan: GAGAL [${e instanceof Error ? e.name + ": " + e.message : e}]`); }
  if (!dapat) { cat("=> Tidak ada jalur tulis BLE yang terbaca. Bila baris 4 gagal \"disconnected\", printer memutus sambungan: matikan-nyalakan printer, Lupakan di Bluetooth HP, pastikan HP lain tidak tersambung."); try { d.gatt?.disconnect(); } catch { /* abaikan */ } return log; }
  try {
    const enc = new TextEncoder();
    const data = new Uint8Array([0x1b, 0x40, ...enc.encode("TES KAMIL LOGISTIK\nSambungan BLE OK\n12345678\n"), 0x1b, 0x64, 0x03]);
    dev = d; tulis = dapat; pasangLepas(d);
    await kirim(data);
    cat("5. Teks uji dikirim. Kertas harus mengeluarkan tulisan 'TES KAMIL LOGISTIK'.");
  } catch (e) { cat(`5. Kirim teks uji: GAGAL [${e instanceof Error ? e.name + ": " + e.message : e}]`); }
  await tunggu(600);
  putus();
  return log;
}

// Audit tampilan semua halaman per peran: tangkapan layar + ukuran masalah (desktop 1440 dan HP 390).
// Pakai: NODE_PATH="$(npm root -g)" OUT=/tmp/audit ROLES=kasir,owner node e2e/audit-tampilan.cjs
// Hanya membaca (tanpa mengubah data). Perlu tumpukan uji yang berjalan di BASE.
const { chromium } = require("playwright");
const fs = require("fs");
const BASE = process.env.BASE || "http://localhost:3100";
const OUT = process.env.OUT || "/tmp/audit";
const AKUN = {
  superadmin: ["owner@uji.id", process.env.OWNER_PASS || "Test1234"],
  kasir: ["kasir@uji.id", "Test1234"],
  finance: ["finance@uji.id", "Test1234"],
  hrd: ["hrd@uji.id", "Test1234"],
  kepala_gudang: ["manajer@uji.id", "Test1234"],
  staf_gudang: ["gudang@uji.id", "Test1234"],
  admin_depo: ["depo@uji.id", "Test1234"],
  kurir: ["kurir@uji.id", "Test1234"],
  sopir: ["sopir@uji.id", "Test1234"],
  cs: ["cs@uji.id", "Test1234"],
  mv: ["mv@uji.id", "Test1234"],
  mv_master: ["mvmaster@uji.id", "Test1234"],
  konten: ["konten@uji.id", "Test1234"],
  dispatcher: ["dispatcher@uji.id", "Test1234"],
  kepala_ops: ["ops@uji.id", "Test1234"],
  kepala_cabang: ["kepcab@uji.id", "Test1234"],
  finance_cabang: ["fincab@uji.id", "Test1234"],
  marketing: ["mkt@uji.id", "Test1234"],
};
const PILIH = (process.env.ROLES || Object.keys(AKUN).join(",")).split(",");
const VP = [["desktop", { width: 1440, height: 900 }], ["hp", { width: 390, height: 844 }]];
const SKIP = /\/ekspor|\/foto|\/unduh|\/cetak|\/keluar|\/cv\/|\/resi\/|\/tagihan\/|\/manifest\/[0-9a-f]|\/korporat\/|\/margin\/|\/kehadiran\//;

async function ukur(page, hp) {
  return page.evaluate((hp) => {
    const vw = innerWidth, out = { geserSamping: document.documentElement.scrollWidth > vw + 1, kecil: [], tepi: [], kosong: false, h1: document.querySelectorAll("h1").length, gambarRusak: 0 };
    const tampak = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && s.opacity !== "0"; };
    document.querySelectorAll("a[href], button, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea, summary").forEach((e) => {
      if (!tampak(e) || e.closest("p, li > p, td")) return;
      const r = e.getBoundingClientRect();
      if (r.height < 40 && r.width > 0 && !(e.tagName === "A" && e.closest("main p"))) out.kecil.push(`${e.tagName.toLowerCase()}${e.className ? "." + String(e.className).split(" ")[0] : ""} ${Math.round(r.width)}x${Math.round(r.height)} "${(e.innerText || e.getAttribute("aria-label") || "").trim().slice(0, 24)}"`);
    });
    document.querySelectorAll("main *").forEach((e) => { if (!tampak(e)) return; const r = e.getBoundingClientRect(); if (r.right > vw + 2 || r.left < -2) { if (out.tepi.length < 6) out.tepi.push(`${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0]} ${Math.round(r.left)}..${Math.round(r.right)}`); } });
    const m = document.querySelector("main"); out.kosong = !m || m.innerText.trim().length < 40;
    document.querySelectorAll("img").forEach((i) => { if (i.complete && i.naturalWidth === 0) out.gambarRusak++; });
    out.kecil = out.kecil.slice(0, 8);
    return out;
  }, hp);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const hasil = [];
  for (const nama of PILIH) {
    const [email, pass] = AKUN[nama] || [];
    if (!email) continue;
    for (const [vpn, ukuran] of VP) {
      const ctx = await b.newContext({ viewport: ukuran, deviceScaleFactor: 1, hasTouch: vpn === "hp" });
      const p = await ctx.newPage();
      const galat = []; p.on("pageerror", (e) => galat.push(String(e).slice(0, 120)));
      try {
        await p.goto(BASE + "/masuk", { waitUntil: "domcontentloaded" }); await p.fill("#email", email); await p.fill("#password", pass); await p.click("button.shine");
        await p.waitForURL(/\/app/, { timeout: 20000 });
      } catch { hasil.push({ peran: nama, vp: vpn, halaman: "(masuk)", gagalMasuk: true }); await ctx.close(); continue; }
      const tautan = new Set(["/app"]);
      const ambil = async () => (await p.$$eval("a[href^='/app']", (as) => as.map((a) => a.getAttribute("href")))).map((h) => h.split("#")[0]).filter((x) => x && !SKIP.test(x.split("?")[0]));
      for (const s of ["/app", "/app/pusat"]) { await p.goto(BASE + s, { waitUntil: "networkidle" }).catch(() => {}); (await ambil()).forEach((h) => tautan.add(h)); }
      // tingkat dua: halaman hub (Operasi, Uang, Orang, ...) memuat tautan ke halaman lain
      for (const h of [...tautan].filter((x) => /pusat|\/app\/(kelola|keuangan|mv)$/.test(x.split("?")[0])).slice(0, 8)) {
        await p.goto(BASE + h, { waitUntil: "networkidle" }).catch(() => {}); (await ambil()).forEach((x) => tautan.add(x));
      }
      for (const h of [...tautan].slice(0, 45)) {
        galat.length = 0;
        await p.goto(BASE + h, { waitUntil: "networkidle" }).catch(() => {}); await p.waitForTimeout(Number(process.env.WAIT || 900));
        const slug = h.replace(/^\/app\/?/, "").replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "beranda";
        const berkas = `${OUT}/${nama}-${vpn}-${slug}.png`;
        // tangkapan seukuran layar sambil menggulir (latar gradien hanya menutupi layar, jadi fullPage menyesatkan)
        const tinggi = await p.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
        const n = Math.min(3, Math.ceil(tinggi / ukuran.height));
        for (let i = 0; i < n; i++) {
          await p.evaluate((y) => window.scrollTo(0, y), i * (ukuran.height - 80)); await p.waitForTimeout(150);
          await p.screenshot({ path: berkas.replace(".png", n > 1 ? `-${i + 1}.png` : ".png") }).catch(() => {});
        }
        await p.evaluate(() => window.scrollTo(0, 0));
        const m = await ukur(p, vpn === "hp").catch(() => ({}));
        const pesanGalat = await p.evaluate(() => [...document.querySelectorAll(".err,[role=alert]")].map((e) => (e.textContent || "").trim().slice(0, 100)).filter(Boolean)).catch(() => []);
        if (pesanGalat.length) console.log(`  GALAT-TAMPIL ${nama} ${vpn} ${h}: ${pesanGalat.join(" | ")}`);
        hasil.push({ peran: nama, vp: vpn, halaman: h, url: new URL(p.url()).pathname, galat: [...galat], pesanGalat, ...m, berkas });
      }
      await ctx.close();
    }
    fs.writeFileSync(`${OUT}/audit.json`, JSON.stringify(hasil, null, 1));
    console.log("selesai", nama);
  }
  await b.close();
  fs.writeFileSync(`${OUT}/audit.json`, JSON.stringify(hasil, null, 1));
})();

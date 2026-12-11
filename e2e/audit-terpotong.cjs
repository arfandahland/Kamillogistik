/** Audit konten terpotong / meluber ke samping di semua halaman semua akun (HP 390 dan desktop 1440).
 *  Mencari elemen yang melewati tepi layar tetapi TIDAK berada di dalam penggulir geser (overflow-x auto/scroll),
 *  wadah overflow hidden/clip yang isinya lebih lebar dari wadah, dan geser samping tingkat halaman.
 *  Pakai: NODE_PATH="$(npm root -g)" node e2e/audit-terpotong.cjs  (env: AKUN=a@uji.id,b@uji.id  LEBAR=390,1440  MAXP=60  OUT=/tmp/potong) */
const { chromium } = require("playwright");
const fs = require("fs");
const BASE = process.env.BASE || "http://localhost:3100", OUT = process.env.OUT || "/tmp/potong", PASS = "Test1234";
const AKUN = (process.env.AKUN || "owner@uji.id,manajer@uji.id,kasir@uji.id,kasir.mks@uji.id,depo.uji@uji.id,gudang@uji.id,kurir@uji.id,sopir@uji.id,finance@uji.id,cs@uji.id,hrd.uji@uji.id,konten.uji@uji.id,mv.jkt@uji.id,mv.master@uji.id,ops@uji.id,mkt@uji.id,kepala.mks@uji.id,admin2.uji@uji.id").split(",");
const LEBAR = (process.env.LEBAR || "390,1440").split(",").map(Number);
const slug = (s) => s.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 60) || "root";
const SKIP = /\/ekspor|\/unduh|\/keluar|\/foto\b|\/cetak|\/surat-jalan|\/berita-acara|\/pod\b|\/tanda-terima|\/absen\/qr/;
const deteksi = () => {
  const W = innerWidth, hasil = [];
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
  const sel = (e) => { const p = []; for (let n = e, i = 0; n && n !== document.body && i < 4; n = n.parentElement, i++) p.unshift(n.tagName.toLowerCase() + (n.classList[0] ? "." + n.classList[0] : "")); return p.join(">"); };
  const penggulir = (e) => { for (let n = e.parentElement; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (/(auto|scroll)/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 1) return true; if (s.position === "fixed") return false; } return false; };
  const geser = document.documentElement.scrollWidth - W;
  if (geser > 1) hasil.push({ jenis: "halaman-geser", sel: "html", info: `+${geser}px` });
  const sudah = new Set();
  for (const e of document.querySelectorAll("body *")) {
    if (!vis(e)) continue;
    const s = getComputedStyle(e);
    if (e.closest("svg, .sr-only, [aria-hidden=true], .noprint, canvas, .ticker, .marq, .carousel, .cstrip, .rtgrid, .strack, .ttrack, .fchips, .chips, .tabbar.scroll")) continue;
    if (s.position === "fixed") continue;
    const r = e.getBoundingClientRect();
    if ((r.right > W + 2 || r.left < -2) && r.width < W * 4 && !penggulir(e)) {
      // hanya laporkan pelanggar paling luar (anak yang induknya sudah melanggar dilewati)
      const p = e.parentElement; if (p && sudah.has(p)) { sudah.add(e); continue; }
      sudah.add(e); hasil.push({ jenis: "melewati-tepi", sel: sel(e), info: `kiri ${Math.round(r.left)} kanan ${Math.round(r.right)} (layar ${W}) teks "${(e.innerText || "").trim().slice(0, 30).replace(/\s+/g, " ")}"` });
    }
    if (/(hidden|clip)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 3 && s.textOverflow !== "ellipsis" && e.clientWidth > 0 && !/^(BODY|HTML|THEAD)$/.test(e.tagName) && !e.closest('thead') && !e.matches("img, video, picture, .avatar, .thumb, .hero, [class*=glow], [class*=blob], [class*=bg]")) {
      const kids = [...e.children].some((c) => { const cr = c.getBoundingClientRect(); return cr.width > 0 && (cr.right > e.getBoundingClientRect().right + 3) && getComputedStyle(c).position !== "absolute"; });
      if (kids) hasil.push({ jenis: "wadah-memotong", sel: sel(e), info: `isi ${e.scrollWidth}px > wadah ${e.clientWidth}px` });
    }
  }
  // daftar mentah: ul/ol bertitik yang isinya tautan baris (tampak seperti HTML polos, bukan kartu)
  for (const l of document.querySelectorAll("main ul, main ol, .appmain ul, .appmain ol")) {
    if (!vis(l) || l.closest("article.prose, .prose, .docprint, .inv-sheet, nav, .tabbar")) continue;
    const st = getComputedStyle(l).listStyleType; if (st === "none") continue;
    if (l.querySelector(":scope > li > a, :scope > li > .rowlink")) hasil.push({ jenis: "daftar-mentah", sel: sel(l), info: `list-style ${st}, ${l.children.length} butir` });
  }
  return hasil.slice(0, 40);
};
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); const semua = [];
  for (const email of AKUN) {
    for (const w of LEBAR) {
      const ctx = await b.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" }); const p = await ctx.newPage();
      await p.goto(`${BASE}/masuk`); await p.fill("#email", email); await p.fill("#password", PASS); await p.click("button.shine");
      await p.waitForURL(/\/app/, { timeout: 25000 }).catch(() => {});
      if (!/\/app/.test(p.url())) { semua.push({ email, w, url: "(masuk)", temuan: [{ jenis: "gagal-masuk", sel: "", info: "" }] }); await ctx.close(); continue; }
      const set = new Set(["/app"]); const antre = ["/app", "/app/pusat"];
      for (let i = 0; i < antre.length && set.size < +(process.env.MAXP || 60); i++) {
        await p.goto(BASE + antre[i], { waitUntil: "networkidle" }).catch(() => {}); await p.waitForTimeout(600);
        const hs = await p.$$eval("a[href^='/app']", (as) => as.map((a) => a.getAttribute("href").split("#")[0].split("?")[0]));
        for (const h of hs) if (!SKIP.test(h) && !set.has(h) && h.length < 60 && set.size < +(process.env.MAXP || 60)) { set.add(h); if (antre.length < 90) antre.push(h); }
      }
      for (const u of set) {
        await p.goto(BASE + u, { waitUntil: "networkidle", timeout: 30000 }).catch(() => {}); await p.waitForTimeout(350);
        if (process.env.STRES) await p.evaluate(() => { document.querySelectorAll('b,small,span,td,p,a,li,dd,h1,h2,h3,label').forEach((e) => { if (e.children.length === 0 && e.textContent.trim().length > 2 && !e.closest('svg,script,style,textarea,select,option,.tabbar,.ticker')) e.textContent += 'XXXXXXXXXXXXXXXXXXXXXXXXXXXX'; }); });
        const t = await p.evaluate(deteksi).catch((e) => [{ jenis: "galat", sel: "", info: String(e) }]);
        semua.push({ email, w, url: u, temuan: t });
        if (t.length) await p.screenshot({ path: `${OUT}/${slug(email)}_${w}_${slug(u)}.png` }).catch(() => {});
      }
      await ctx.close();
    }
  }
  fs.writeFileSync(`${OUT}/hasil.json`, JSON.stringify(semua, null, 1));
  const ber = semua.filter((x) => x.temuan.length); const grup = {};
  for (const x of ber) for (const t of x.temuan) { const k = `${t.jenis} | ${x.w < 600 ? "HP" : "PC"} | ${t.sel}`; (grup[k] = grup[k] || { n: 0, contoh: [] }); grup[k].n++; if (grup[k].contoh.length < 2) grup[k].contoh.push(`${x.email} ${x.url} ${t.info}`); }
  console.log(`diaudit ${semua.length} halaman×lebar, bermasalah ${ber.length}`);
  for (const [k, v] of Object.entries(grup).sort((a, b) => b[1].n - a[1].n).slice(0, 60)) console.log(`${v.n}x ${k}\n     ${v.contoh.join("\n     ")}`);
  await b.close();
})();

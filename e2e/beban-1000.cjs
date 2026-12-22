const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://localhost:3100";
const OUT = process.env.OUT || "/tmp";
const PASS = "Test1234";
const results = [];
const problems = [];
const ok = (name, cond, extra = "") => { results.push({ name, ok: !!cond }); console.log(cond ? "  OK  " : "  GAGAL", name, cond ? "" : extra); };
const text = (p) => p.evaluate(() => document.body.innerText);

async function ctxFor(browser, vp = { width: 390, height: 844 }) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => problems.push(`PAGEERROR ${page.url()} ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource.*(40[134]|503)|Failed to load resource: net::ERR_FAILED|Failed to fetch RSC payload/.test(m.text())) problems.push(`CONSOLE ${page.url()} ${m.text().slice(0, 160)}`); });
  page.on("response", (r) => { if (r.status() >= 500) problems.push(`HTTP${r.status()} ${r.url()}`); });
  return { ctx, page };
}
async function login(browser, email, pass = PASS, vp) {
  const { ctx, page } = await ctxFor(browser, vp);
  await page.goto(`${BASE}/masuk`, { waitUntil: "networkidle" });
  await page.fill("#email", email); await page.fill("#password", pass);
  await page.click("button.shine");
  await Promise.race([page.waitForURL(/\/app/, { timeout: 45000 }), page.waitForSelector(".err", { timeout: 15000 })]).catch(() => {});
  return { ctx, page, loggedIn: /\/app/.test(page.url()) };
}
/** Pilih alamat tujuan lengkap (Sulawesi Selatan, Kota Makassar, Panakkukang, desa pertama) pada form resi. */
async function isiWilayah(p, nama = "area") {
  const b = `#${nama}`;
  const tunggu = (sel) => p.waitForFunction((s) => document.querySelectorAll(s + " option").length > 1, sel, { timeout: 15000 });
  await tunggu(`${b}-prov`); await p.selectOption(`${b}-prov`, { label: "Sulawesi Selatan" });
  await tunggu(`${b}-kab`); await p.selectOption(`${b}-kab`, { label: "Kota Makassar" });
  await tunggu(`${b}-kec`); await p.selectOption(`${b}-kec`, { label: "Panakkukang" });
  await tunggu(`${b}-desa`); const v = await p.$eval(`${b}-desa option:nth-child(2)`, (o) => o.value); await p.selectOption(`${b}-desa`, v);
  if (nama === "area" && (await p.locator("input[name=skema]").count()) > 0) { await p.locator("label", { has: p.locator("input[name=skema][value=DTD]") }).click(); }
  if (nama === "area" && (await p.locator("input[name=sumber]").count()) > 0) { await p.locator("label", { has: p.locator("input[name=sumber][value=LANGSUNG]") }).click(); }
  if (nama === "area" && (await p.locator("input[name=tipePelanggan]").count()) > 0 && !(await p.locator("input[name=tipePelanggan]:checked").count())) { await p.locator("label", { has: p.locator("input[name=tipePelanggan][value=BIASA]") }).click(); }
  if (nama === "area" && (await p.locator("input[name=sj]").count()) > 0) { await p.locator("label", { has: p.locator("input[name=sj][value=tidak]") }).click(); }
  if (nama === "area" && (await p.locator("input[name=packing]").count()) > 0) {
    await p.locator("label", { has: p.locator("input[name=packing][value=TIDAK_PERLU]") }).click();
    if ((await p.locator("input[name=asuransi]:checked").count()) === 0) await p.locator("label", { has: p.locator("input[name=asuransi][value=tidak]") }).click();
    await p.locator("input[name=setuju]").check();
  }
}
/** Akun Finance Pusat (satu-satunya peran yang boleh menerbitkan invoice). Dibuat sekali di awal uji. */
async function act(page, locator) {
  const before = page.url();
  await locator.click();
  // Tombol berbahaya meminta konfirmasi lewat lembar bawah: tekan tombol utamanya.
  const ya = page.locator(".ui-sheet .sheet-aksi .btn.block:not(.ghost)").first();
  if (await ya.waitFor({ timeout: 1200 }).then(() => true).catch(() => false)) await ya.click();
  await page.waitForFunction((b) => location.href !== b, before, { timeout: 20000 }).catch(() => {});
  await page.locator(".ok, .err").first().waitFor({ timeout: 15000 }).catch(() => {});
  await page.waitForLoadState("networkidle").catch(() => {});
  const ok_ = await page.locator(".ok").count(), err = await page.locator(".err").count();
  return { ok: ok_ > 0 ? (await page.locator(".ok").first().innerText()) : null, err: err > 0 ? (await page.locator(".err").first().innerText()) : null };
}
const pilihTujuan = async (page, kota = "Makassar") => { await selectByText(page, "#tujuan", kota); await page.selectOption("#moda", "LAUT"); };
const selectByText = (page, sel, sub) => page.evaluate(([s, t]) => { const el = document.querySelector(s) || document.querySelector(s.replace('name=ke]', 'name=ke_lain]')); if (!el) return !!document.querySelector(s.replace('select', 'input[type=hidden]')); const o = [...el.options].find((x) => x.text.includes(t)); if (!o) return false; el.value = o.value; el.dispatchEvent(new Event("change", { bubbles: true })); return true; }, [sel, sub]);

// Uji beban: satu resi 1000 koli. Ukur waktu buat resi, buka detail, cetak label (semua jenis). Jalankan setelah e2e/setup.sh dan server aktif.
(async () => {
  const browser = await chromium.launch();
  const t0 = () => Date.now(); const dt = (a) => `${((Date.now() - a) / 1000).toFixed(1)} dtk`;
  const k = await login(browser, "kasir@uji.id", PASS, { width: 1440, height: 900 }); const p = k.page;
  await p.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
  await pilihTujuan(p);
  await p.fill("#isi", "Barang beban"); await p.fill("#pengirim", "PT Beban Uji"); await p.fill("#hp_pengirim", "081234567890");
  await p.fill("#penerima", "Budi Beban"); await p.fill("#hp_penerima", "082233445566"); await p.fill("#alamat", "Jl. Pettarani No. 5, Makassar");
  await p.fill("#jumlah", "1000"); await p.fill("#nilai", "1500000");
  await isiWilayah(p);
  let a = t0();
  const r = await act(p, p.getByRole("button", { name: "Buat resi" }));
  console.log("buat resi 1000 koli:", dt(a), JSON.stringify(r).slice(0, 160));
  const id = p.url().match(/resi\/([0-9a-f-]+)/)?.[1]; console.log("resi", id);
  a = t0(); await p.goto(`${BASE}/app/resi/${id}`, { waitUntil: "networkidle" }); console.log("buka detail:", dt(a), "tinggi", await p.evaluate(() => document.body.scrollHeight));
  a = t0(); await p.goto(`${BASE}/app/resi/${id}/cetak`, { waitUntil: "networkidle" }); console.log("buka cetak:", dt(a));
  console.log((await p.locator("main").innerText()).slice(0, 700));
  for (const j of ["Banyak koli", "Marking", "Resi induk"]) {
    const b = p.getByRole("button", { name: new RegExp(j) }); if (await b.count()) { a = t0(); await b.first().click(); await p.waitForTimeout(500); console.log("jenis", j, dt(a), "label di layar:", await p.locator(".lbl, .lh, .lmk, [class^=label]").count()); }
  }
  await p.screenshot({ path: "/tmp/beban-cetak.png" });
  console.log("masalah:", problems.slice(0, 5));
  await browser.close();
})();

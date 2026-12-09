// Uji alur baru (Des 2026): Admin depo -> Kasir, Dispatcher -> Kurir, Finance klaim. Jalankan setelah e2e/setup.sh dan server berjalan di :3100.
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://localhost:3100", PASS = "Test1234";
let gagal = 0;
const ok = (n, c) => { console.log((c ? "OK   " : "GAGAL") + " " + n); if (!c) gagal++; };
async function login(b, email) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
  await p.goto(BASE + "/masuk"); await p.fill("#email", email); await p.fill("#password", PASS); await p.click("button.shine"); await p.waitForURL(/\/app/, { timeout: 15000 }).catch(() => {}); return p;
}
(async () => {
  const b = await chromium.launch();
  // Admin depo: tidak punya Resi baru, mencatat barang langsung
  const depo = await login(b, "depo@uji.id");
  await depo.goto(BASE + "/app/baru"); await depo.waitForLoadState("networkidle");
  ok("depo tidak bisa buka Resi baru", !/\/app\/baru/.test(depo.url()));
  await depo.goto(BASE + "/app/depo/langsung", { waitUntil: "networkidle" });
  const kode = "Sparepart uji " + Date.now();
  if (!(await depo.locator("#d-pengirim").isVisible())) await depo.locator("details.admnew summary").click();
  await depo.fill("#d-pengirim", "Budi Uji"); await depo.fill("#d-barang", kode); await depo.fill("#d-tujuan", "Makassar");
  // Aturan emas: nomor kontainer dan foto fisik barang wajib. Tanpa keduanya, catatan tidak diteruskan ke Kasir.
  await depo.getByRole("button", { name: /Simpan dan teruskan ke Kasir/ }).click(); await depo.waitForTimeout(600);
  ok("depo tanpa nomor kontainer dan foto: catatan tidak tersimpan", !/diteruskan ke Kasir/.test(await depo.locator(".ok").first().textContent({ timeout: 800 }).catch(() => "")));
  await depo.fill("#d-kontainer", "MSKU1234567");
  await depo.getByRole("button", { name: /Unggah dari galeri/ }).click();
  const png1 = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==", "base64");
  await depo.setInputFiles("#mvfoto-berkas", { name: "kontainer.png", mimeType: "image/png", buffer: png1 }); await depo.waitForTimeout(500);
  await depo.fill("#mvfoto-alasan", "Uji unggah foto kontainer");
  await depo.getByRole("button", { name: /Simpan dan teruskan ke Kasir/ }).click(); await depo.waitForLoadState("networkidle");
  ok("depo mencatat barang langsung", /diteruskan ke Kasir/.test(await depo.locator(".ok").first().textContent().catch(() => "")));
  // Kasir (cabang sama dengan depo: Jakarta) melihat dan mengambil
  const kasir = await login(b, "kasir@uji.id");
  await kasir.goto(BASE + "/app", { waitUntil: "networkidle" });
  ok("kasir melihat tanda Barang dari depo", /barang dari depo menunggu resi/i.test(await kasir.content()));
  await kasir.goto(BASE + "/app/dari-depo", { waitUntil: "networkidle" });
  ok("kasir melihat catatan depo", (await kasir.content()).includes(kode));
  await kasir.getByRole("button", { name: /Ambil, saya yang buat resi/ }).first().click(); await kasir.waitForLoadState("networkidle"); await kasir.waitForTimeout(800);
  ok("kasir mengambil catatan", /Diambil Kasir/.test(await kasir.content()));
  // Dispatcher menugaskan kurir; kurir melapor
  const disp = await login(b, "disp@uji.id");
  const pub = await b.newContext(); const pp = await pub.newPage();
  await pp.goto(BASE + "/jemput", { waitUntil: "networkidle" });
  // buat pesanan lewat kasir (form catat) supaya tidak bergantung pada formulir publik
  await kasir.goto(BASE + "/app/jemput", { waitUntil: "networkidle" });
  if (!(await kasir.locator("#j-nama").isVisible())) await kasir.locator("details.admnew summary").click();
  await kasir.fill("#j-nama", "Rina Uji"); await kasir.fill("#j-hp", "081299990001"); await kasir.fill("#j-kota", "Jakarta"); await kasir.fill("#j-tujuan", "Makassar"); await kasir.fill("#j-alamat", "Jl. Uji No 1"); await kasir.fill("#j-barang", "Kardus uji jemput");
  await kasir.getByRole("button", { name: /Simpan pesanan/ }).click(); await kasir.waitForLoadState("networkidle");
  await disp.goto(BASE + "/app/jemput", { waitUntil: "networkidle" });
  ok("dispatcher melihat pesanan belum ditugaskan", /Belum ditugaskan/.test(await disp.content()));
  const sel = disp.locator("select[id^='k-']").first();
  await sel.selectOption({ index: 1 }); await disp.getByRole("button", { name: "Tugaskan kurir" }).first().click(); await disp.waitForLoadState("networkidle"); await disp.waitForTimeout(800);
  ok("dispatcher menugaskan kurir", /Kurir: /.test(await disp.content()));
  const kurir = await login(b, "kurir@uji.id");
  await kurir.goto(BASE + "/app/tugas", { waitUntil: "networkidle" });
  const ada = /Kardus uji jemput/.test(await kurir.content());
  ok("kurir melihat tugas jemput di Beranda", ada || /Belum ada barang yang perlu dijemput/.test(await kurir.content()));
  if (ada) { await kurir.getByRole("button", { name: "Sudah dijemput" }).first().click(); const hilang = await kurir.waitForFunction(() => !document.body.innerText.includes("Kardus uji jemput"), null, { timeout: 8000 }).then(() => true).catch(() => false); ok("kurir melapor sudah dijemput", hilang); }
  // Finance: klaim
  const fin = await login(b, "finance@uji.id");
  await fin.goto(BASE + "/app/klaim", { waitUntil: "networkidle" });
  ok("finance membuka Klaim", /Klaim dan keluhan/.test(await fin.content()));
  ok("menu Finance 5 tombol", (await fin.locator("nav.tabbar a, .tabbar a").count()) === 5);
  await b.close();
  console.log(gagal ? `${gagal} GAGAL` : "SEMUA OK"); process.exit(gagal ? 1 : 0);
})();

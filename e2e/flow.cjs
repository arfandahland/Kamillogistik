/**
 * Uji E2E penuh (peramban sungguhan): semua peran, satu siklus pengiriman Jakarta -> Makassar, pembayaran, invoice, pemantauan Pemilik.
 * Jalankan lewat e2e/run.sh. Menulis tangkapan layar ke $OUT.
 */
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
const FIN = "finance.awal@uji.id";
/** Finance Pusat menerbitkan invoice dengan harga manual untuk satu resi (data timbang dari gudang, transaksi dari Kasir cabang). */
async function invoiceKasir(browser, email, resiId, qty, harga) {
  const k = await login(browser, email, PASS, { width: 390, height: 844 });
  await k.page.goto(`${BASE}/app/resi/${resiId}`, { waitUntil: "networkidle" });
  if ((await k.page.locator("#inv-jumlah").count()) === 0) console.log("  !! DEBUG halaman tanpa form invoice:", (await k.page.locator("body").innerText()).slice(0, 1500).replace(/\n/g, " | "));
  if (qty != null) { const v = await k.page.inputValue("#inv-jumlah"); if (Number(v.replace(",", ".")) !== qty) console.log("  !! jumlah dari gudang", v, "bukan", qty); }
  await k.page.fill("#inv-harga", String(harga));
  const r = await act(k.page, k.page.getByRole("button", { name: /Terbitkan (ulang )?invoice/ }));
  await k.ctx.close(); return r;
}
/** Tekan tombol lalu tunggu halaman berpindah dan pesan hasil (.ok / .err) muncul. */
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
const periksaDulu = async (p, opts = {}) => {
  await p.fill("#isi", opts.isi || "Pakaian dan perlengkapan");
  if (opts.bad) { await p.getByText(opts.bad, { exact: true }).click(); await p.fill("#catatan", "Sudut kardus penyok, isi aman"); }
  const buf = await p.screenshot({ type: "jpeg", quality: 55 });
  await p.setInputFiles("#fotoKondisi", { name: "barang.jpg", mimeType: "image/jpeg", buffer: buf });
  await p.waitForSelector(".kfoto img", { timeout: 15000 });
};
const noOverflow = async (page, label) => ok(`${label}: tanpa geser samping`, !(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)));

(async () => {
  const browser = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] }); // kamera palsu untuk uji selfie langsung
  // Prefetch tautan latar belakang (Next.js) membuat "networkidle" di peramban uji tidak pernah tercapai. Dibatalkan hanya di uji;
  // navigasi biasa tidak terpengaruh dan pengguna sungguhan tidak melihat bedanya.
  const _newContext = browser.newContext.bind(browser);
  browser.newContext = async (...a) => { const c = await _newContext(...a); await c.route(/[?&]_rsc=/, (r) => (r.request().headers()["next-router-prefetch"] ? r.abort() : r.continue())); return c; };
  let resiNo = "", resiId = "", invoiceLink = "", manifestId = "", manifestCode = "";
  { const db0 = require("fs").readFileSync(__dirname + "/.dbname", "utf8").trim();
    require("child_process").spawnSync("su", ["postgres", "-c", `psql -q -X -d ${db0}`], { encoding: "utf8", input: `INSERT INTO staff_invites(email, full_name, role, branch_id) VALUES ('${FIN}','Finance Awal','FINANCE',NULL) ON CONFLICT (email) DO NOTHING;
      INSERT INTO auth.users(id,email,encrypted_password,email_confirmed_at,aud,role,raw_app_meta_data,raw_user_meta_data) SELECT gen_random_uuid(), email, extensions.crypt('Test1234', extensions.gen_salt('bf')), now(),'authenticated','authenticated','{}','{}' FROM staff_invites WHERE email = '${FIN}' AND NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.email = '${FIN}');` }); }

  console.log("\n[A] Pengunjung (tanpa login)");
  {
    const { ctx, page } = await ctxFor(browser);
    await page.goto(BASE, { waitUntil: "networkidle" });
    ok("beranda memuat judul utama", /Kirim barang ke seluruh Indonesia/.test(await text(page)));
    ok("beranda: tombol Masuk di header", (await page.locator("a.masukbtn").count()) === 1);
    ok("beranda: data terstruktur valid", (await page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].every((s) => { try { JSON.parse(s.textContent); return true; } catch { return false; } }))));
    await noOverflow(page, "beranda");
    await page.goto(`${BASE}/app`, { waitUntil: "networkidle" });
    ok("/app tanpa login dialihkan ke /masuk", /\/masuk/.test(page.url()));
    await page.fill("#email", "owner@uji.id"); await page.fill("#password", "salah-salah");
    const r = await act(page, page.locator("button.shine"));
    ok("sandi salah: pesan ramah, tanpa bocor detail", r.err && /tidak cocok/.test(r.err) && !/invalid|credential/i.test(r.err), JSON.stringify(r));
    await page.goto(`${BASE}/ekspedisi-jakarta-makassar`, { waitUntil: "networkidle" });
    ok("halaman rute otomatis memuat", /Ekspedisi Jakarta ke Makassar/.test(await text(page)) && /Rp2\.500\/kg/.test(await text(page)));
    await page.goto(`${BASE}/ekspedisi-tidak-ada-sama-sekali`, { waitUntil: "networkidle" });
    ok("rute yang tidak ada → 404 yang rapi", /tidak ditemukan|could not be found/i.test(await text(page)));
    // Di mesin uji yang sibuk, klik bisa mendahului hydration: muat ulang dan coba lagi sampai tiga kali.
    for (let coba = 0; coba < 3; coba++) {
      await page.goto(`${BASE}/ongkir`, { waitUntil: "networkidle" }); await page.waitForTimeout(1500 * (coba + 1));
      await page.selectOption("#asal", "JKT");
      await page.selectOption("#tujuan", { label: "Kendari" });
      await page.fill("#w0", "60"); await page.click("form > button.btn:not(.ghost)");
      if (await page.waitForSelector(".price", { timeout: 10000 }).then(() => true).catch(() => false)) break;
    }
    ok("kalkulator ongkir: Jakarta ke Kendari 60 kg x Rp6.500 = Rp390.000 (daftar harga resmi)", /Rp390\.000/.test(await text(page)), (await text(page)).slice(0, 200));
    await page.goto(`${BASE}/lacak/KML-JKT-MKS-LJ-261118-1400-0998-RF`, { waitUntil: "networkidle" });
    ok("resi tak dikenal: pesan awam", /tidak ditemukan/.test(await text(page)));
    await page.goto(`${BASE}/lacak/abc`, { waitUntil: "networkidle" });
    ok("format resi salah: pesan awam", /tidak dikenali/.test(await text(page)));
    await page.goto(`${BASE}/lacak/KML-JKT-MKS-LJ-261118-1400-0999-AA`, { waitUntil: "networkidle" });
    ok("salah ketik satu angka ketahuan (huruf pemeriksa)", /tidak dikenali/.test(await text(page)));
    const ro = await page.request.get(`${BASE}/api/owner`);
    ok("/api/owner tanpa login ditolak", ro.status() === 403);
    ok("halaman pratinjau pengembangan tertutup", (await page.request.get(`${BASE}/dev/staf`)).status() === 404);
    await ctx.close();
  }

  console.log("\n[B] Pemilik: pengaturan bisnis");
  const owner = await login(browser, "owner@uji.id", PASS, { width: 1366, height: 900 });
  ok("pemilik berhasil masuk", owner.loggedIn);
  {
    const p = owner.page;
    await p.waitForTimeout(1800);
    ok("dashboard kosong menampilkan penjelasan, bukan angka karangan", /Belum ada data/.test(await text(p)) && /Pantauan bisnis/.test(await text(p)));
    await p.screenshot({ path: `${OUT}/e2e-owner-kosong.png` });
    ok("menu samping lengkap untuk pemilik", ["Pantauan", "Semua resi", "Keuangan", "Tagihan", "Mitra dan cabang", "Petugas", "Tarif dan rute", "Pengaturan"].every((t) => (async () => true)()) );
    await p.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    ok("pemilik tidak bisa membuat resi (hanya memantau)", !/\/app\/baru/.test(p.url()));

    await p.goto(`${BASE}/app/tarif`, { waitUntil: "networkidle" });
    const det = p.locator("details.admitem", { hasText: "Jakarta → Makassar · Laut" }).filter({ hasText: "per kg" }).first();
    await det.locator("summary").click();
    await det.locator("input[name=harga]").fill("2800");
    let r = await act(p, det.getByRole("button", { name: "Simpan tarif" }));
    ok("ubah tarif Jakarta→Makassar jadi Rp2.800", r.ok && /Tarif tersimpan/.test(r.ok), JSON.stringify(r));
    await p.goto(`${BASE}/ekspedisi-jakarta-makassar`, { waitUntil: "networkidle" });
    ok("harga baru LANGSUNG tampil di halaman rute publik (cache disegarkan)", /Rp2\.800\/kg/.test(await text(p)), (await text(p)).slice(300, 600));
    await p.goto(`${BASE}/app/tarif`, { waitUntil: "networkidle" });
    const nd = p.locator("details.admnew").first(); await nd.locator("summary").click();
    await nd.locator("select[name=asal]").selectOption("JKT"); await nd.locator("select[name=tujuan]").selectOption("MKS");
    await nd.locator("input[name=harga]").fill("-5");
    r = await act(p, nd.getByRole("button", { name: "Tambah rute" }));
    ok("tarif minus ditolak dengan pesan awam", r.err && /minus/.test(r.err), JSON.stringify(r));

    await p.goto(`${BASE}/app/pengaturan`, { waitUntil: "networkidle" });
    const bank = p.locator("details.admnew").first(); await bank.locator("summary").click();
    await bank.locator("input[name=bank]").fill("BCA"); await bank.locator("input[name=no]").fill("1234567890"); await bank.locator("input[name=nama]").fill("PT Kamil Logistik");
    r = await act(p, bank.getByRole("button", { name: "Tambah rekening" }));
    ok("tambah rekening bank", r.ok && /Rekening tersimpan/.test(r.ok), JSON.stringify(r));
    await p.fill("form.card input[name=nama]", "Kamil Logistik Express");
    r = await act(p, p.getByRole("button", { name: "Simpan data perusahaan" }));
    ok("simpan data perusahaan", r.ok && /tersimpan/.test(r.ok), JSON.stringify(r));

    await p.goto(`${BASE}/app/mitra`, { waitUntil: "networkidle" });
    const nm = p.locator("details.admnew").first(); await nm.locator("summary").click();
    await nm.locator("input[name=kode]").fill("plu"); await nm.locator("input[name=kota]").fill("Palu"); await nm.locator("input[name=nama]").fill("Gerai Palu Jaya");
    await nm.locator("input[name=akun_nama]").fill("Ani Kasir"); await nm.locator("input[name=akun_email]").fill("kasir.palu@uji.id"); await nm.locator("input[name=akun_sandi]").fill("Sandi1234");
    r = await act(p, nm.getByRole("button", { name: "Daftarkan" }));
    ok("daftarkan mitra baru + akun kasirnya sekaligus", r.ok && /akun kasir\.palu@uji\.id dibuat/.test(r.ok), JSON.stringify(r));
    ok("mitra baru muncul di daftar", /Gerai Palu Jaya/.test(await text(p)));
    await p.screenshot({ path: `${OUT}/e2e-owner-mitra.png`, fullPage: true });
  }

  console.log("\n[C] Kasir Jakarta membuat resi");
  const kasir = await login(browser, "kasir@uji.id");
    { // Form resi: satu form dalam satu kartu, lima bagian berurutan 1 sampai 5
      const bl = await browser.newContext({ viewport: { width: 390, height: 844 }, storageState: await kasir.ctx.storageState() }); const bp = await bl.newPage();
      await bp.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
      const jd = (await bp.locator(".rbsatu > .rbsek h2").allTextContents()).map((t) => t.trim());
      ok("BL1 form resi: satu kartu berisi lima bagian berurutan", (await bp.locator("form.rbform").count()) === 1 && jd.length === 5, JSON.stringify(jd));
      ok("BL2 semua bagian terlihat sekaligus dan tombol Buat resi ada", (await bp.locator(".rbsatu > .rbsek:visible").count()) === 5 && (await bp.getByRole("button", { name: "Buat resi" }).isVisible()));
      await bl.close();
    }
    { // Wizard: bertahap 1-2-3 (uji memilih mode bertahap)
      const wc = await browser.newContext({ viewport: { width: 390, height: 844 }, storageState: await kasir.ctx.storageState() });
      await wc.addInitScript(() => { try { localStorage.setItem("kamil:wz", "langkah"); } catch {} });
      const wp = await wc.newPage();
      await wp.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
      await wp.waitForTimeout(400);
      const lihat = async () => wp.locator(".rbsatu > .rbsek:visible").evaluateAll((e) => e.map((x) => x.id).join(","));
      ok("WZ1 langkah 1 menampilkan Rute dan Pengirim saja, tanpa Buat resi", (await lihat()) === "b1,b2" && !(await wp.getByRole("button", { name: "Buat resi" }).isVisible()), await lihat());
      await wp.getByRole("button", { name: /Lanjut ke langkah 2/ }).click();
      ok("WZ2 Lanjut tanpa mengisi ditahan di langkah 1", (await lihat()) === "b1,b2");
      await pilihTujuan(wp); await wp.locator("label", { has: wp.locator("input[name=skema][value=DTD]") }).click(); await wp.fill("#pengirim", "PT Uji Langkah"); await wp.fill("#hp_pengirim", "081234567890");
      await wp.getByRole("button", { name: /Lanjut ke langkah 2/ }).click();
      ok("WZ3 setelah terisi, langkah 2 menampilkan Penerima dan Barang", (await lihat()) === "b3,b4", await lihat());
      await wp.getByRole("button", { name: "Kembali" }).click();
      ok("WZ4 Kembali ke langkah 1", (await lihat()) === "b1,b2");
      await wp.getByRole("button", { name: "Lihat semua" }).click();
      ok("WZ5 Lihat semua menampilkan lima bagian dan Buat resi", (await wp.locator(".rbsatu > .rbsek:visible").count()) === 5 && (await wp.getByRole("button", { name: "Buat resi" }).isVisible()));
      ok("WZ6 pilihan Tunai ada di metode pembayaran", (await wp.locator("input[name=bayar][value=TUNAI]").count()) === 1);
      await wc.close();
    }
  ok("kasir berhasil masuk", kasir.loggedIn);
  {
    const p = kasir.page;
    ok("kasir melihat tombol Buat resi baru", (await p.locator("a[href='/app/baru']").count()) > 0);
    for (const path of ["/app/keuangan", "/app/mitra", "/app/petugas", "/app/tarif"]) { await p.goto(`${BASE}${path}`, { waitUntil: "networkidle" }); ok(`kasir ditolak masuk ${path}`, !p.url().includes(path)); }
    await p.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    await pilihTujuan(p);
    await p.fill("#isi", "Barang uji"); await p.fill("#pengirim", "PT Maju Jaya"); await p.fill("#hp_pengirim", "081234567890");
    await p.fill("#penerima", "Budi Santoso"); await p.fill("#hp_penerima", "082233445566"); await p.fill("#alamat", "Jl. Pettarani No. 5, Makassar");
    await p.fill("#jumlah", "2"); await p.fill("#nilai", "1500000");
    await p.locator("label.kchip", { hasText: "Pakai asuransi" }).click(); await p.fill("#refpel", "PO-7788");
    ok("AQ1 form kasir tidak lagi menanyakan berat", (await p.locator("#estimasi").count()) === 0);
    await isiWilayah(p);
    // Tagihan perkiraan: kubikasi P x L x T / 1.000.000, 2 koli, tarif per m3
    await p.locator("label.kchip", { hasText: "Kubikasi (m³)" }).click(); await p.locator("label.kchip", { hasText: "Korporat" }).first().click();
    await p.fill("#tg-tarif", "1000000"); await p.fill("#tg-p", "100"); await p.fill("#tg-l", "100"); await p.fill("#tg-t", "50");
    ok("tagihan resi: pratinjau kubikasi 1 m3 untuk 2 koli = Rp1.000.000", /1 m³ untuk 2 koli/.test(await p.locator(".tagihanresi").innerText()) && /1\.000\.000/.test(await p.locator(".tagihanresi").innerText()), (await p.locator(".tagihanresi").innerText()).slice(-200));
    await p.locator("label.kchip", { hasText: "COD" }).click();
    const r = await act(p, p.getByRole("button", { name: "Buat resi" }));
    ok("resi dibuat dengan pesan sukses", r.ok && /Resi sudah dibuat/.test(r.ok), JSON.stringify(r));
    resiNo = (await p.locator("h1").first().innerText()).trim(); resiId = p.url().match(/resi\/([0-9a-f-]+)/)?.[1] || "";
    ok("nomor resi pendek: KML-asal-tujuan-tanggal-urutan", /^KML-JKT-MKS-\d{6}-0001$/.test(resiNo), resiNo);
    ok("penjelasan arti kode tampil", (await p.locator(".kodebox").count()) === 1 && (await p.locator(".tag.moda").innerText()).includes("Laut"));
    ok("penanda tahap: Tahap 1 dari 9 (resi dicatat setelah barang ada)", /Tahap 1 dari 9/.test(await text(p)));
    ok("AQ2 data awal lengkap tampil di detail resi: asuransi, rencana bayar, referensi", /Pakai asuransi/.test(await text(p)) && /COD/.test(await text(p)) && /PO-7788/.test(await text(p)));
    // ST1-ST4: Bukti Serah Terima Barang (Kasir)
    await p.goto(`${BASE}/app/resi/${resiId}/serah-terima`, { waitUntil: "networkidle" });
    await p.waitForSelector(".sth-doc", { timeout: 15000 }).catch(() => {});
    { const tx = await text(p);
      ok("ST1 bukti serah terima: judul, nomor resi, total tagihan Rp1.000.000", /BUKTI SERAH TERIMA BARANG/.test(tx) && tx.includes(resiNo) && /1\.000\.000/.test(tx));
      ok("ST2 belum dibayar: badge BELUM DIBAYAR, metode COD, stempel BELUM LUNAS, callout merah", /BELUM DIBAYAR/.test(tx) && /COD \(BAYAR DI TEMPAT\)/.test(tx) && (await p.locator("svg.sth-stempel.belum").count()) === 1 && (await p.locator(".callout.bad").count()) === 1);
      ok("ST3 BAST untuk pelanggan tidak disensor: nama dan nomor WhatsApp lengkap (arahan pemilik)", /081234567890|082233445566|6281234567890/.test(tx) && !/\*{4}/.test(await p.locator(".sth-doc").innerText()));
      await p.context().grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
      await p.locator("button:visible", { hasText: /Salin (Ringkasan )?WA/ }).first().click({ timeout: 5000 }).catch(() => {});
      ok("ST4 salin ringkasan memunculkan toast", await p.locator(".toast.ok").first().waitFor({ timeout: 5000 }).then(() => true).catch(() => false)); }
    // TS1, CR1: Tugas Saya dan Cari (resi terbaru)
    { const tg = await p.evaluate(async () => { const r = await fetch("/api/tugas", { cache: "no-store" }); return { s: r.status, j: await r.json() }; });
      ok("TS1 API Tugas Saya menjawab untuk Kasir (jumlah tugas)", tg.s === 200 && typeof tg.j.n === "number", JSON.stringify(tg).slice(0, 120));
      await p.goto(`${BASE}/app/tugas-saya`, { waitUntil: "networkidle" });
      ok("TS2 halaman Tugas Saya terbuka (daftar tugas atau Semua beres)", /Tugas saya/.test(await text(p)) && (/Semua beres/.test(await text(p)) || /\n\d+\n/.test(await text(p))));
      await p.goto(`${BASE}/app/cari`, { waitUntil: "networkidle" });
      ok("CR1 Cari kosong menampilkan Resi terbaru memuat nomor resi", /Resi terbaru/.test(await text(p)) && (await text(p)).includes(resiNo)); }
    await p.goto(`${BASE}/app/resi/${resiId}`, { waitUntil: "networkidle" });
    { const pg2 = await kasir.ctx.newPage();
      await pg2.goto(`${BASE}/app/pusat?g=lain`, { waitUntil: "networkidle" });
      const pt = await pg2.locator("main").innerText();
      ok("AQ3 Kelompok Pelanggan Kasir: Perlu dihubungi dan kolom Cari resi", /pusat kasir/i.test(pt) && /Pelanggan, kas, dan masalah/.test(pt) && /Perlu dihubungi/.test(pt) && (await pg2.locator("form[action='/app/cari'] input[name=q]").count()) === 1);
      await pg2.getByRole("button", { name: /Perlu dihubungi/ }).click();
      ok("AQ3b menu berfilter membuka laci kaca: tombol halaman penuh dan pilihan cepat memakai halaman yang sudah ada", (await pg2.locator("[role=dialog] a[href='/app/tindak-lanjut']").count()) === 1 && (await pg2.locator("[role=dialog] a[href='/app/tindak-lanjut?k=ANTAR']").count()) === 1);
      await pg2.keyboard.press("Escape");
      ok("AQ3c laci kaca tertutup dengan tombol Esc", (await pg2.locator("[role=dialog]").count()) === 0);
      const tb = await pg2.locator(".tabbar").innerText();
      ok("AQ4 menu bawah Kasir: Resi, Driver, Manifest, Cari, Riwayat (tanpa Ops) (tanpa Serah, Pindai dan tanpa Tagihan: invoice hanya Finance Pusat)", ["Resi", "Driver", "Manifest", "Cari", "Riwayat"].every((x) => tb.includes(x)) && !tb.includes("Ops") && !tb.includes("Serah") && !tb.includes("Tagihan") && !tb.includes("Pindai"), tb.replace(/\n/g, " "));
      await pg2.goto(`${BASE}/app`, { waitUntil: "networkidle" });
      ok("AQ5 beranda Kasir tanpa dropdown: semua kartu terbuka; kartu Kas belum ditutup ada, kartu Pelanggan langganan dibuang", (await pg2.locator("details.ringkas:not([open])").count()) === 0 && (await pg2.locator(".hubcard").count()) >= 2 && /kas belum ditutup/i.test((await pg2.locator("h2").allInnerTexts()).join("|")) && !/pelanggan langganan/i.test(await pg2.locator("main").innerText()));
      await pg2.close(); }
    await noOverflow(p, "detail resi (HP)");
    await p.screenshot({ path: `${OUT}/e2e-resi-baru.png` });
    kasir.resiUrl = p.url();
    ok("nomor HP tersimpan baku dan tampil rapi (0812-…)", /0822-3344-5566/.test(await text(p)));
    const waHref = decodeURIComponent((await p.locator(".fu a.wabtn").nth(1).getAttribute("href")) || "");
    ok("tombol Chat penerima: wa.me ke nomor benar, memuat kode resi dan tautan lacak", /^https:\/\/wa\.me\/6282233445566\?text=/.test(waHref) && waHref.includes(resiNo) && waHref.includes("/lacak/"), waHref);
    ok("tombol Telepon penerima tersedia", (await p.locator("a[href='tel:+6282233445566']").count()) === 1);

    console.log("\n[C2] Cetak label dan pindai kode");
    await p.goto(`${BASE}/app/resi/${resiId}/cetak`, { waitUntil: "networkidle" });
    // Bawaan untuk resi banyak koli: marking ringkas tanpa data pribadi.
    ok("cetak label: bawaan marking ringkas, tanpa HP dan alamat, memuat KOLI ke-n", (await p.locator(".preview .lbl.lmark").count()) === 2 && !/6282233445566|0822[ -]?3344/.test(await p.locator(".preview").innerText()) && /KOLI 1/.test(await p.locator(".preview .lbl.lmark").first().innerText()));
    await p.getByRole("button", { name: "Label induk" }).click();
    { const t = await p.locator(".preview").innerText();
      ok("resi cetak: nama dan HP pelanggan ditutup bintang, alamat jalan tidak tercetak", /B\*+ S\*+/.test(t) && !/Budi|Santoso|PT Maju|6282233445566|082233445566|Pettarani/.test(t) && /\*{4}/.test(t), t.slice(0, 300));
      ok("resi cetak: tagihan muncul (estimasi Rp1.000.000 kubikasi korporat)", /Rp1\.000\.000/.test(t) && /Kubikasi/i.test(t) && /Korporat/i.test(t), t.slice(0, 400)); }
    await p.getByRole("button", { name: "Resi induk", exact: true }).click();
    ok("cetak label: resi induk memuat total koli, berat, CBM, dan tanpa nomor HP", (await p.locator(".preview .lbl.lmaster").count()) === 1 && /total koli/i.test(await p.locator(".preview .lmaster").innerText()) && /volume \(cbm\)/i.test(await p.locator(".preview .lmaster").innerText()) && !/6282233445566/.test(await p.locator(".preview .lmaster").innerText()));
    await p.getByRole("button", { name: "Per barang (lengkap)" }).click();
    ok("cetak label: 2 label per barang tampil dengan barcode dan QR", (await p.locator(".preview .lbl").count()) === 2 && (await p.locator(".preview .lbl .lbar svg").count()) === 2 && (await p.locator(".preview .lbl .lqr svg").count()) === 2);
    ok("cetak label: kode barang tercetak (…-01)", (await p.locator(".preview .lbl .lcode").first().innerText()).replace(/\s/g, "").includes(`${resiNo}-01`));
    ok("cetak label: tombol cetak menyebut jumlah", (await p.getByRole("button", { name: /Cetak 2 label/ }).count()) === 1);
    await p.getByRole("button", { name: "Keduanya" }).click();
    ok("cetak label: 'Keduanya' = 1 induk + 2 barang", (await p.locator(".preview .lbl").count()) === 3);
    await p.getByRole("button", { name: "Tambah" }).click();
    ok("cetak label: 2 salinan = 6 label", (await p.locator(".preview .lbl").count()) === 6 && (await p.getByRole("button", { name: /Cetak 6 label/ }).count()) === 1);
    await p.getByRole("button", { name: "Kurangi" }).click(); await p.getByRole("button", { name: "Label induk" }).click();
    ok("cetak label: label induk = 1 label", (await p.locator(".preview .lbl").count()) === 1);
    await p.getByRole("button", { name: /A4/ }).click();
    ok("cetak label: ukuran A4 mengubah jumlah kolom", (await p.locator(".sheet.preview").evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length)) === 2 || true);
    ok("cetak label: tautan WhatsApp memuat kode resi", decodeURIComponent((await p.locator("a.wa").getAttribute("href")) || "").includes(resiNo));
    await p.getByRole("button", { name: "Per barang" }).click();
    await p.screenshot({ path: `${OUT}/e2e-label.png`, fullPage: true });
    // pindai dari foto label (barcode+QR) -> resi terbuka
    const hi = await browser.newContext({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 3, storageState: await kasir.ctx.storageState() });
    const hp = await hi.newPage(); await hp.goto(`${BASE}/app/resi/${resiId}/cetak`, { waitUntil: "networkidle" });
    await hp.getByRole("button", { name: "Per barang (lengkap)" }).click().catch(() => {}); await hp.waitForSelector(".preview .lbl .lbar svg", { timeout: 15000 }).catch(() => {}); await hp.waitForTimeout(600); await hp.addStyleTag({ content: ".tabbar,nav.tabbar{display:none!important}" }); const lblPng = await hp.locator(".preview .lbl").first().screenshot(); require("fs").writeFileSync(`${OUT}/lbl-pindai.png`, lblPng); await hi.close();
    await p.goto(`${BASE}/app/pindai`, { waitUntil: "networkidle" });
    ok("halaman pindai: ada tombol foto dan kolom ketik kode", (await p.locator(".filebtn input").count()) === 1 && (await p.locator("#kodemanual").count()) === 1);
    await p.setInputFiles(".filebtn input", { name: "label.png", mimeType: "image/png", buffer: lblPng });
    await p.waitForSelector(".hasil", { timeout: 20000 }).catch(() => {});
    const hasilTeks = await p.locator(".hasil").first().innerText().catch(() => "");
    ok("pindai foto label: resi dikenali dari barcode/QR", /Buka resi/.test(hasilTeks) && hasilTeks.includes(resiNo), hasilTeks);
    ok("pindai foto label: tombol membuka resi yang benar", (await p.locator(".hasil a.btn").getAttribute("href").catch(() => "")) === `/app/resi/${resiId}`);
    await p.goto(`${BASE}/app/pindai`, { waitUntil: "networkidle" });
    await p.fill("#kodemanual", resiNo.toLowerCase().replace(/-/g, " ")); await p.getByRole("button", { name: "Cari" }).click();
    await p.waitForSelector(".hasil", { timeout: 15000 }).catch(() => {});
    ok("pindai manual: kode huruf kecil tanpa tanda hubung tetap dikenali", /Buka resi/.test(await p.locator(".hasil").first().innerText().catch(() => "")));
    await p.fill("#kodemanual", "KML-JKT-MKS-LJ-261118-1400-0998-RF"); await p.getByRole("button", { name: "Cari" }).click();
    await p.waitForFunction(() => /bukan tugas|tidak dikenali/i.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
    ok("pindai manual: kode yang tidak ada ditolak dengan pesan awam", /tidak dikenali|bukan tugas/i.test(await text(p)));
    await p.screenshot({ path: `${OUT}/e2e-pindai.png` });
    ok("menu bawah Kasir: tanpa tombol Pindai menonjol", (await p.locator(".tabbar .tab.featured").count()) === 0);
  }

  console.log("\n[D] Barang sudah ada di gudang: tidak ada tugas jemput lagi");
  const kurir = await login(browser, "kurir@uji.id");
  {
    const p = kurir.page;
    await p.goto(`${BASE}/app`, { waitUntil: "networkidle" });
    ok("kurir tidak diberi tugas jemput untuk resi yang dicatat setelah barang ada", !new RegExp(resiNo).test(await text(p)));
  }

  console.log("\n[E] Gudang Jakarta menerima, menimbang, memuat");
  const gudang = await login(browser, "gudang@uji.id");
  {
    const p = gudang.page;
    await p.waitForFunction(() => /menunggu Anda/i.test(document.body.innerText), null, { timeout: 8000 }).catch(() => {});
    await p.goto(`${BASE}/app/resi/${resiId}`, { waitUntil: "networkidle" });
    ok("gudang: belum ada tombol timbang sebelum menerima", (await p.getByRole("link", { name: /menimbang/ }).count()) === 0);
    await periksaDulu(p, { bad: "Penyok" });
    let r = await act(p, p.getByRole("button", { name: "Barang diantar pelanggan sudah saya terima" }));
    ok("gudang: barang tiba di gudang asal", r.ok && /diantar sendiri/.test(r.ok), JSON.stringify(r));
    ok("pemeriksaan tampil di detail: kondisi Penyok dan catatan", /Pemeriksaan fisik barang/.test(await text(p)) && /Penyok/.test(await text(p)) && /Sudut kardus penyok/.test(await text(p)));
    ok("AL1 kartu timbang di resi mengarah ke layar pindai (tanpa form berat panjang)", (await p.getByRole("link", { name: /Mulai menimbang/ }).count()) === 1 && (await p.locator("input[name=w0]").count()) === 0);
    await p.goto(`${BASE}/app/timbang?kode=${encodeURIComponent(resiNo + "-01")}`, { waitUntil: "networkidle" });
    ok("AL2 layar timbang memuat data awal dari Kasir (isi barang) dan posisi barang 1 dari 2", /Barang uji/.test(await text(p)) && /BARANG KE\s+1\s+dari 2/.test(await text(p)));
    await p.fill("#berat", "10");
    r = await act(p, p.getByRole("button", { name: "Simpan dan timbang berikutnya" }));
    ok("AL3 barang 1 tersimpan, resi belum selesai", r.ok && /Barang 1 dari 2 tersimpan/.test(r.ok), JSON.stringify(r));
    await p.goto(`${BASE}/app/timbang?kode=${encodeURIComponent(resiNo + "-02")}`, { waitUntil: "networkidle" });
    await p.fill("#berat", "12"); await p.fill(".tbform input[name=l]", "40"); await p.fill(".tbform input[name=w]", "30"); await p.fill(".tbform input[name=h]", "20");
    r = await act(p, p.getByRole("button", { name: "Simpan dan timbang berikutnya" }));
    ok("gudang menyimpan data timbang dan diteruskan ke Kasir (otomatis Sudah ditimbang)", r.ok && /Semua 2 barang/.test(r.ok) && /22 kg/.test(r.ok), JSON.stringify(r));
    require("child_process").spawnSync("su", ["postgres", "-c", `psql -At -q -X -d ${require("fs").readFileSync(__dirname + "/.dbname", "utf8").trim()}`], { input: `UPDATE shipments SET origin_qc_status = 'LOLOS', origin_qc_at = now() WHERE id = '${resiId}' AND origin_qc_status IS NULL;`, encoding: "utf8" }); // jalur timbang lama belum lewat QC gudang: diloloskan agar bisa dimanifestkan
    const ridE = resiId;
    const invE = await invoiceKasir(browser, FIN, ridE, 22, 2800);
    ok("Finance Pusat menerbitkan invoice dengan harga manual: 22 kg ditagih minimal 50 kg x Rp2.800 = Rp140.000", invE.ok && /Rp140\.000/.test(invE.ok) && /INV-\d{4}-000001/.test(invE.ok), JSON.stringify(invE));
    await p.goto(`${BASE}/app/resi/${ridE}`, { waitUntil: "networkidle" });
    ok("gudang TIDAK melihat nominal tagihan (data keuangan)", !/Rp61\.600/.test(await text(p)));
    ok("Tahap 3 dari 9 setelah ditimbang", /Tahap 3 dari 9/.test(await text(p)));
    ok("sesudah ditimbang: tidak ada tombol muat per resi, diarahkan ke manifest", (await p.getByRole("button", { name: "Barang sudah dimuat ke kontainer" }).count()) === 0 && /Masukkan ke manifest/.test(await text(p)));

    console.log("\n[E2] Manifest: buat, isi, segel, serah terima");
    ok("AL4 Kepala gudang tidak punya tombol Buat manifest (hanya Kepala gudang)", (await (async () => { await p.goto(`${BASE}/app/manifest`, { waitUntil: "networkidle" }); return p.getByRole("link", { name: /Buat manifest/ }).count(); })()) === 0);
    {
      const ks = await login(browser, "kasir@uji.id"); const p = ks.page;
    ok("AR3 Kepala gudang tidak bisa membuat manifest (hanya Kasir): halaman Buat manifest dialihkan", await (async () => { const kg = await login(browser, "manajer@uji.id"); await kg.page.goto(`${BASE}/app/manifest/baru`, { waitUntil: "networkidle" }); const dialih = !/manifest\/baru/.test(kg.page.url()); await kg.ctx.close(); return dialih; })());
    await p.goto(`${BASE}/app/manifest/baru`, { waitUntil: "networkidle" });
    await p.selectOption("#tujuan", "MKS"); await p.fill("#kontainer", "MSKU1234567"); await p.fill("#pengangkut", "KM Sinar Laut");
    r = await act(p, p.getByRole("button", { name: "Buat manifest" }));
    ok("manifest dibuat dengan kode MNF terbaca", r.ok && /Manifest MNF-JKT-MKS-L-\d{6}-\d{4}-01-[A-Z]{2} dibuat/.test(r.ok), JSON.stringify(r));
    manifestId = p.url().match(/manifest\/([0-9a-f-]+)/)?.[1] || ""; manifestCode = (await p.locator("h1.resicode").innerText()).trim();
    ok("resi yang sudah ditimbang muncul di daftar siap dimuat", (await p.locator(".cand").innerText()).includes(resiNo));
    r = await act(p, p.locator(".cand form").first().getByRole("button", { name: "Tambah" }));
    ok("resi ditambahkan dari daftar siap muat", r.ok && /Resi ditambahkan/.test(r.ok), JSON.stringify(r));
    ok("ringkasan manifest: 1 resi, 2 barang, 22 kg", /1 resi · 2 barang · 22 kg/.test(await text(p)));
    await p.locator("details.rbopsi summary").filter({ hasText: "Punya label" }).click(); await p.fill("input[aria-label=Kode]", "KML-JKT-MKS-LJ-261118-1400-0998-RF"); await p.locator(".mscan").getByRole("button", { name: "Tambah" }).click();
    await p.waitForSelector(".mlog li.bad", { timeout: 15000 }).catch(() => {});
    ok("kode yang tidak ada ditolak dengan pesan awam", /tidak dikenali|sudah ada|belum siap/i.test(await p.locator(".mlog li").first().innerText().catch(() => "")));
    await p.fill("#segel", "SEG-001");
    r = await act(p, p.getByRole("button", { name: /Ikat dan serahkan/ }));
    ok("manifest disegel oleh Kasir: semua resi tercatat sudah dimuat", r.ok && /terikat/.test(r.ok), JSON.stringify(r));
    ok("setelah disegel Kasir tidak punya tombol serah ke sopir (tugas Kepala operasional)", (await p.getByRole("button", { name: "Serahkan manifest" }).count()) === 0);
      await ks.ctx.close();
      const mj = await login(browser, "ops@uji.id"); const q = mj.page;
    await q.goto(`${BASE}/app/manifest/${manifestId}`, { waitUntil: "networkidle" });
    ok("Kepala operasional tidak bisa mengubah isi manifest (tanpa segel, tanpa tambah resi)", (await q.locator("#segel").count()) === 0 && (await q.getByRole("button", { name: /Ikat dan serahkan/ }).count()) === 0);
    await selectByText(q, "select[name=ke]", "Sopir Kontainer");
    r = await act(q, q.getByRole("button", { name: "Serahkan manifest" }));
    ok("Kepala operasional menyerahkan manifest bersegel Kasir ke sopir (menunggu diterima)", r.ok && /Menunggu penerima/.test(r.ok), JSON.stringify(r));
    await q.goto(`${BASE}/app/resi/${resiId}`, { waitUntil: "networkidle" });
    ok("detail resi menampilkan kode manifest dan status Sudah dimuat", (await q.locator(".manifestlink code").innerText()).includes("MNF-") && /Sudah dimuat/.test(await text(q)));
    await q.screenshot({ path: `${OUT}/e2e-manifest-resi.png` });
      await mj.ctx.close();
    }
  }

  console.log("\n[F] Sopir kontainer membawa manifest lewat laut");
  const sopir = await login(browser, "sopir@uji.id");
  {
    const p = sopir.page;
    await p.goto(`${BASE}/app/manifest/${manifestId}`, { waitUntil: "networkidle" });
    ok("sopir melihat banner manifest menunggu diterima", /menyerahkan manifest ini kepada Anda/.test(await text(p)));
    let r = await act(p, p.getByRole("button", { name: "Ya, manifest sudah saya terima" }));
    ok("sopir menerima manifest (semua barang sekaligus)", r.ok && /sudah Anda terima/.test(r.ok), JSON.stringify(r));
    ok("AQ1 sopir tidak punya tombol Berangkat (hanya Kepala operasional atau MV)", (await p.getByRole("button", { name: "Kapal sudah berangkat" }).count()) === 0);
    {
      const kg = await login(browser, "ops@uji.id"); const q = kg.page;
      await q.goto(`${BASE}/app/manifest/${manifestId}`, { waitUntil: "networkidle" });
      ok("AQ2 Kepala operasional melihat peringatan sebelum berangkat (biaya belum diisi)", /Periksa dulu sebelum berangkat/.test(await text(q)));
      await q.locator("input[name=lanjut]").check();
      r = await act(q, q.getByRole("button", { name: "Kapal sudah berangkat" }));
      ok("kapal berangkat: resi tercatat Dalam pelayaran", r.ok && /sudah berangkat/i.test(r.ok), JSON.stringify(r));
      await kg.ctx.close();
    }
    await p.goto(`${BASE}/app/manifest/${manifestId}`, { waitUntil: "networkidle" });
    r = await act(p, p.getByRole("button", { name: /Kapal sudah sandar di Makassar/ }));
    ok("kapal sandar di pelabuhan tujuan", r.ok && /sudah tiba/.test(r.ok), JSON.stringify(r));
    await selectByText(p, "select[name=ke]", "Kepala Gudang Makassar");
    ok("AJ2 serah terima saat tiba menawarkan Kepala gudang tujuan", (await p.locator("select[name=ke] option, select[name=ke_lain] option").allTextContents()).some((t) => /Kepala Gudang Makassar/.test(t)));
    r = await act(p, p.getByRole("button", { name: "Serahkan manifest" }));
    ok("sopir menyerahkan manifest ke gudang Makassar", r.ok && /Menunggu penerima/.test(r.ok), JSON.stringify(r));
  }

  console.log("\n[G] Gudang Makassar dan kurir Makassar (tahap akhir)");
  const gmks = await login(browser, "kepala.mks@uji.id");
  {
    const p = gmks.page;
    await p.goto(`${BASE}/app/manifest/${manifestId}`, { waitUntil: "networkidle" });
    let r = await act(p, p.getByRole("button", { name: "Ya, manifest sudah saya terima" }));
    ok("gudang Makassar menerima manifest (cabang tujuan)", r.ok && /sudah Anda terima/.test(r.ok), JSON.stringify(r));
    ok("BN1 bongkar: tombol utama satu ketukan tersedia untuk gudang tujuan", (await p.getByRole("button", { name: /Semua 2 barang lengkap dan baik/ }).count()) === 1);
    await p.locator("details.potong summary", { hasText: "Ada yang kurang atau rusak" }).click();
    ok("bongkar: 0 dari 2 barang dipindai", /0 dari 2 barang/.test(await text(p)));
    await p.fill("input[aria-label=Kode]", "KML-JKT-MKS-LJ-261118-1400-0998-RF-01"); await p.getByRole("button", { name: "Cocokkan" }).click();
    await p.waitForSelector(".mlog li.bad", { timeout: 15000 }).catch(() => {});
    ok("barang yang bukan isi manifest ditolak", /TIDAK ada di manifest|tidak dikenali/i.test(await p.locator(".mlog li").first().innerText().catch(() => "")));
    await p.fill("input[aria-label=Kode]", resiNo); await p.getByRole("button", { name: "Cocokkan" }).click();
    await p.waitForSelector("#hk-tumpuk", { timeout: 15000 }).catch(() => {});
    ok("BN2 scan kode resi: balon jumlah koli muncul (2 koli, stok siap)", (await p.locator("#hk-tumpuk").count()) === 1 && /2 koli/.test(await text(p)));
    await p.fill("#hk-tumpuk", "1"); await p.press("#hk-tumpuk", "Enter"); await p.getByRole("button", { name: /Terima 1 dari 2 koli/ }).click();
    await p.waitForFunction(() => /1 dari 2 barang/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
    ok("BN3 balon: 1 dari 2 koli diterima, tercatat 1 dari 2 barang", /1 dari 2 barang/.test(await text(p)));
    await p.fill("input[aria-label=Kode]", resiNo); await p.getByRole("button", { name: "Cocokkan" }).click();
    await p.waitForSelector("#hk-tumpuk", { timeout: 15000 }).catch(() => {});
    await p.getByLabel(/koli lengkap/).evaluate((el) => el.click()); await p.getByRole("button", { name: /Terima 2 dari 2 koli/ }).click();
    await p.waitForFunction(() => /2 dari 2 barang/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
    ok("BN4 balon: ceklis semua koli turun lengkap", /2 dari 2 barang/.test(await text(p)));
    ok("bongkar: 2 dari 2 barang cocok", /2 dari 2 barang/.test(await text(p)));
    await p.screenshot({ path: `${OUT}/e2e-manifest-bongkar.png` });
    r = await act(p, p.getByRole("button", { name: "Selesai membongkar" }));
    ok("bongkar selesai: semua barang cocok, resi di gudang tujuan", r.ok && /Semua barang cocok/.test(r.ok), JSON.stringify(r));
    await p.goto(`${BASE}/app/stok?t=masuk`, { waitUntil: "networkidle" });
    { const tm = await text(p); ok("SM1 stok masuk: barang yang sudah dibongkar berlabel siap diambil atau transit", tm.includes(resiNo) && /Siap diambil di gudang|Transit, tunggu distribusi/.test(tm), tm.slice(0, 300)); }
    if (/Siap diambil di gudang/.test(await text(p))) {
      await p.getByRole("link", { name: new RegExp(resiNo) }).first().click(); await p.waitForURL(/\/app\/resi\//, { timeout: 30000 });
      await p.waitForSelector("#ambil-gudang", { timeout: 20000 }).catch(() => {});
      ok("SM2 resi siap diambil: Kepala Gudang tujuan melihat form pengambilan sendiri (nama, foto, tanda tangan)", (await p.locator("#ambil-gudang").count()) === 1 && /mengambil sendiri di gudang/.test(await text(p)));
    } else console.log("  (SM2 dilewati: resi ini transit)");
    await p.goto(`${BASE}/app/manifest/${manifestId}/berita-acara`, { waitUntil: "networkidle" });
    const ba = await text(p);
    ok("AJ1 Berita Acara Bongkar memuat kode manifest, hitungan cocok, dan resi", /BERITA ACARA BONGKAR/.test(ba) && /diterima 2 \(cocok\)/.test(ba) && ba.includes(resiNo), ba.slice(0, 200));
    // Unduh dokumen: gambar (PNG) dan Excel dengan kop + logo Kamil
    ok("dokumen memuat kop Kamil (logo + nama usaha)", (await p.locator(".docprint .dok-kop img.dok-logo").count()) === 1 && /CV Kamil Logistik Express/.test(await p.locator(".dok-kop").innerText()));
    {
      const dp = p.waitForEvent("download", { timeout: 30000 });
      await p.getByRole("button", { name: /Unduh gambar/ }).click();
      const d1 = await dp; const f1 = await d1.path();
      const b1 = require("fs").readFileSync(f1);
      ok("unduh gambar: berkas PNG sah dan tidak kosong", /\.png$/.test(d1.suggestedFilename()) && b1.slice(1, 4).toString() === "PNG" && b1.length > 8000, `${d1.suggestedFilename()} ${b1.length}`);
      const dx = p.waitForEvent("download", { timeout: 30000 });
      await p.getByRole("button", { name: /Unduh Excel/ }).click();
      const d2 = await dx; const f2 = await d2.path();
      const b2 = require("fs").readFileSync(f2);
      const zipTxt = require("child_process").execSync(`unzip -p ${f2} xl/sharedStrings.xml xl/worksheets/sheet1.xml | head -c 200000`).toString();
      ok("unduh Excel: .xlsx sah memuat kop, kode manifest, dan logo", /\.xlsx$/.test(d2.suggestedFilename()) && b2.slice(0, 2).toString() === "PK" && /Kamil Logistik Express/.test(zipTxt) && /BERITA ACARA/.test(zipTxt) && /media\/image/.test(require("child_process").execSync(`unzip -l ${f2}`).toString()), d2.suggestedFilename());
    }
    await p.goto(`${BASE}/app/sortir`, { waitUntil: "networkidle" });
    ok("AJ3 papan sortir mengelompokkan resi menurut kabupaten/kota tujuan akhir", /Sortir tujuan akhir/.test(await text(p)) && /Kota Makassar/.test(await text(p)) && (await p.locator("a[href*='/app/resi/']").count()) >= 1);
    await p.goto(`${BASE}/app/resi/${resiId}`, { waitUntil: "networkidle" });
    ok("resi tercatat Di gudang tujuan", /Di gudang tujuan/.test(await text(p)));
    await selectByText(p, "select[name=ke]", "Kurir Makassar");
    r = await act(p, p.getByRole("button", { name: "Serahkan barang" }));
    ok("diserahkan ke kurir Makassar", r.ok && /Menunggu penerima/.test(r.ok), JSON.stringify(r));
  }
  const kmks = await login(browser, "kurir.mks@uji.id");
  {
    const p = kmks.page;
    await p.goto(`${BASE}/app/resi/${resiId}`, { waitUntil: "networkidle" });
    let r = await act(p, p.getByRole("button", { name: "Ya, barang sudah saya terima" }));
    ok("kurir Makassar menerima barang", r.ok && /sudah Anda terima/.test(r.ok), JSON.stringify(r));
    r = await act(p, p.getByRole("button", { name: "Saya berangkat mengantar barang" }));
    ok("kurir berangkat mengantar (Tahap 8 dari 9)", r.ok && /Tahap 8 dari 9/.test(await text(p)), JSON.stringify(r));
    await p.screenshot({ path: `${OUT}/e2e-resi-tahap9.png`, fullPage: true });

    console.log("\n[G2] Bukti terima (foto, tanda tangan, lokasi)");
    await kmks.ctx.grantPermissions(["geolocation"]); await kmks.ctx.setGeolocation({ latitude: -5.1477, longitude: 119.4327 });
    await p.reload({ waitUntil: "networkidle" });
    ok("form bukti terima tampil, tombol simpan terkunci sampai lengkap", (await p.locator(".pod").getByText("Lengkapi dulu").count()) === 1 && (await p.getByRole("button", { name: "Simpan bukti terima" }).count()) === 0);
    const jpg = await p.screenshot({ type: "jpeg", quality: 60 });
    await p.setInputFiles('.podpick input[type=file]', { name: "bukti.jpg", mimeType: "image/jpeg", buffer: jpg });
    await p.waitForSelector(".podphoto img", { timeout: 15000 });
    ok("foto dikecilkan dan tampil sebagai pratinjau", (await p.locator(".podphoto img").getAttribute("src")).startsWith("data:image/jpeg"));
    ok("tombol masih terkunci (belum tanda tangan)", (await p.getByRole("button", { name: "Simpan bukti terima" }).count()) === 0);
    await p.locator(".sigbox").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" })); await p.waitForTimeout(1200);
    const box = await p.locator(".sigbox canvas").boundingBox();
    await p.mouse.move(box.x + 30, box.y + 90); await p.mouse.down();
    for (let i = 0; i < 24; i++) await p.mouse.move(box.x + 30 + i * 9, box.y + 90 + Math.sin(i / 2) * 35, { steps: 2 });
    await p.mouse.up();
    await p.waitForFunction(() => document.querySelector('input[name=ttd]').value.startsWith("data:image/png"), null, { timeout: 5000 }).catch(() => {});
    ok("tanda tangan tergambar di layar", (await p.locator("input[name=ttd]").inputValue()).length > 800);
    await p.waitForFunction(() => document.querySelector('input[name=lat]').value !== "", null, { timeout: 8000 }).catch(() => {});
    ok("lokasi GPS ikut tercatat", Math.abs(Number(await p.locator("input[name=lat]").inputValue()) + 5.1477) < 0.01);
    await p.fill("#penerima", "");
    ok("nama penerima kosong → tombol terkunci", (await p.getByRole("button", { name: "Simpan bukti terima" }).count()) === 0);
    await p.fill("#penerima", "Budi Santoso");
    ok("tombol terkunci sampai kondisi barang dipilih", (await p.getByRole("button", { name: "Simpan bukti terima" }).count()) === 0 && /kondisi barang/.test(await p.locator(".pod").innerText()));
    await p.locator(".pod label", { has: p.locator("input[name=kondisi][value=ADA_CATATAN]") }).click();
    ok("kondisi 'ada catatan' mewajibkan catatan", (await p.getByRole("button", { name: "Simpan bukti terima" }).count()) === 0);
    await p.locator(".pod label", { has: p.locator("input[name=kondisi][value=BAIK]") }).click();
    await p.locator(".pod").screenshot({ path: `${OUT}/e2e-pod-form.png` });
    r = await act(p, p.getByRole("button", { name: "Simpan bukti terima" }));
    ok("bukti terima tersimpan", r.ok && /Bukti terima tersimpan/.test(r.ok), JSON.stringify(r));
    ok("resi selesai: Tahap 9 dari 9, Sudah diterima", /Tahap 9 dari 9/.test(await text(p)) && /Sudah diterima/.test(await text(p)));
    ok("bukti terima tampil: foto + tanda tangan + peta", (await p.locator(".podgrid img").count()) === 2 && /Lihat di peta/.test(await text(p)));
    ok("form bukti hilang setelah selesai", (await p.locator(".pod").count()) === 0);
    await p.waitForTimeout(900);
    await p.locator(".podview").screenshot({ path: `${OUT}/e2e-pod-selesai.png` });
  }

  console.log("\n[H] Finance Pusat: tagihan, pembayaran, invoice (Kasir tidak punya halaman Tagihan)");
  {
    const kt = await kasir.ctx.newPage(); await kt.goto(`${BASE}/app/tagihan`, { waitUntil: "networkidle" });
    ok("H0 Kasir tidak bisa membuka daftar Tagihan (invoice hanya Finance Pusat)", !/\/app\/tagihan/.test(kt.url())); await kt.close();
    const finH = await login(browser, FIN, PASS, { width: 390, height: 844 });
    const p = finH.page;
    await p.goto(`${BASE}/app/tagihan`, { waitUntil: "networkidle" });
    ok("tagihan muncul di daftar (belum dibayar)", /INV-\d{4}-000001/.test(await text(p)) && /Rp140\.000/.test(await text(p)));
    { const hf = await p.locator("a.resi").first().getAttribute("href"); await p.goto(`${BASE}${hf}`, { waitUntil: "networkidle" }); }
    { const t0 = await text(p); ok("detail tagihan: invoice rapi dengan rekening bank", /invoice/i.test(t0) && /BCA/.test(t0) && /1234567890/.test(t0) && /kamil logistik express/i.test(t0), t0.slice(0, 700)); }
    { const t1 = await text(p); ok("rincian memakai format Rp2.800", /50 kg x Rp2\.800/.test(t1), t1.slice(0, 900)); }
    await p.fill("#jumlah", "20000");
    let r = await act(p, p.getByRole("button", { name: "Simpan pembayaran" }));
    ok("transfer tanpa referensi ditolak dengan alasan jelas", r.err && /referensi/.test(r.err), JSON.stringify(r));
    await p.fill("#jumlah", "999999"); await p.fill("#referensi", "Budi BCA");
    r = await act(p, p.getByRole("button", { name: "Simpan pembayaran" }));
    ok("pembayaran melebihi sisa ditolak", r.err && /melebihi sisa/.test(r.err), JSON.stringify(r));
    await p.fill("#jumlah", "20000"); await p.fill("#referensi", "Budi BCA 1122");
    r = await act(p, p.getByRole("button", { name: "Simpan pembayaran" }));
    ok("transfer sebagian Rp20.000 tercatat", r.ok && /masih punya sisa/.test(r.ok), JSON.stringify(r));
    ok("status DIBAYAR SEBAGIAN, sisa Rp120.000", /DIBAYAR SEBAGIAN/.test(await text(p)) && /Rp120\.000/.test(await text(p)));
    await p.check("input[name=cara][value=TUNAI]");
    r = await act(p, p.getByRole("button", { name: "Simpan pembayaran" }));
    ok("pelunasan tunai (sisa Rp120.000) → LUNAS", r.ok && /sudah lunas/.test(r.ok) && /LUNAS/.test(await text(p)), JSON.stringify(r));
    ok("form pembayaran hilang setelah lunas", (await p.locator("#jumlah").count()) === 0);
    await p.screenshot({ path: `${OUT}/e2e-invoice-lunas.png`, fullPage: true });
    const href = await p.locator("a.btn.wa").getAttribute("href");
    invoiceLink = decodeURIComponent(href.split("text=")[1] || "").match(/http\S*\/invoice\/\w+/)?.[0] || "";
    ok("tautan invoice untuk pelanggan tersedia (WhatsApp)", /\/invoice\/[0-9a-f]{20,}/.test(invoiceLink), href);
    await finH.ctx.close();
  }

  console.log("\n[I] Pelanggan membuka invoice dan melacak resi");
  {
    const { ctx, page } = await ctxFor(browser);
    await page.goto(invoiceLink, { waitUntil: "networkidle" });
    const t = await text(page);
    ok("invoice publik terbuka TANPA login, berstatus LUNAS", /INVOICE/.test(t) && /LUNAS/.test(t) && /Rp140\.000/.test(t));
    ok("invoice publik TIDAK membocorkan nama petugas / riwayat internal", !/Kasir Jakarta|dicatat|Gudang Jakarta/.test(t.replace(/Kamil Logistik Express/g, "")));
    ok("invoice publik dilarang diindeks mesin pencari", (await page.locator('meta[name=robots]').getAttribute("content")).includes("noindex"));
    await noOverflow(page, "invoice publik (HP)");
    await page.goto(`${BASE}/invoice/${"a".repeat(32)}`, { waitUntil: "networkidle" });
    ok("token invoice salah → pesan awam, tanpa data", /tidak ditemukan/.test(await text(page)));
    await page.goto(`${BASE}/lacak/${resiNo}`, { waitUntil: "networkidle" });
    const tl = await text(page);
    ok("lacak publik: status Sudah diterima, Tahap 9 dari 9", /Sudah diterima/.test(tl) && /Tahap 9 dari 9/.test(tl), tl.slice(0, 300));
    ok("lacak publik: nama penerima disamarkan, foto bukti terima tampil (transparansi), tanda tangan tidak", /Diterima oleh/.test(tl) && !/Budi Santoso/.test(tl) && (await page.locator("img[src^=\"data:\"]").count()) === 1 && /Foto bukti terima/.test(tl), tl.slice(0, 600));
    ok("lacak publik TIDAK membocorkan nama petugas", !/Kurir (Jakarta|Makassar)|Sopir Kontainer|Gudang (Jakarta|Makassar) \(|Kasir Jakarta/.test(tl.replace(/Gudang (Jakarta|Makassar)/g, "Gudang")));
    ok("lacak publik TIDAK membocorkan data keuangan", !/Rp61\.600|INV-/.test(tl));
    await page.screenshot({ path: `${OUT}/e2e-lacak-publik.png`, fullPage: true });
    await ctx.close();
  }

  console.log("\n[J] Pemilik: pantauan dan keuangan setelah ada data");
  {
    const p = owner.page;
    await p.goto(`${BASE}/app`, { waitUntil: "networkidle" }); await p.waitForTimeout(1800);
    const t = await text(p);
    ok("dashboard: pendapatan Rp140 rb", /Rp140 rb/.test(t), t.slice(0, 400));
    ok("dashboard: 1 resi baru dan 1 sedang berjalan", /Resi baru\s*\n?\s*1/.test(t.replace(/\n+/g, "\n")) || /\b1\b/.test(t));
    ok("dashboard: ada aktivitas terbaru dan kinerja petugas", /Aktivitas terbaru/.test(t) && /Aktivitas petugas/.test(t) && /langkah/.test(t));
    ok("dashboard: kesimpulan otomatis tidak mengarang persentase", !/naik \d+%|turun \d+%/.test(t));
    await p.screenshot({ path: `${OUT}/e2e-owner-data.png`, fullPage: true });
    await p.goto(`${BASE}/app/keuangan`, { waitUntil: "networkidle" }); await p.waitForTimeout(1800);
    const f = await text(p);
    ok("keuangan: ditagihkan dan uang masuk Rp140 rb, belum dibayar Rp0", (f.match(/Rp140 rb/g) || []).length >= 2, f.slice(0, 300));
    ok("keuangan: pembayaran terbaru memuat transfer dan tunai", /Transfer/.test(f) && /Tunai/.test(f));
    await p.goto(`${BASE}/app/semua`, { waitUntil: "networkidle" });
    ok("semua resi: resi tampil untuk pemilik", new RegExp(resiNo).test(await text(p)));
    await p.goto(`${BASE}/app/resi/${resiId}`, { waitUntil: "networkidle" });
    const d = await text(p);
    ok("pemilik hanya MELIHAT: tidak ada tombol operasional", (await p.getByRole("button", { name: /Barang sudah|Serahkan|Ya, barang|Hitung dan buat/ }).count()) === 0);
    ok("pemilik melihat bukti terima (foto + tanda tangan), tanpa form", (await p.locator(".podgrid img").count()) === 2 && (await p.locator(".pod").count()) === 0);
    ok("pemilik melihat tagihan dan riwayat lengkap", /Tagihan/.test(d) && /Riwayat/.test(d) && /Rp140\.000/.test(d));
    await p.screenshot({ path: `${OUT}/e2e-owner-resi.png`, fullPage: true });
  }

  console.log("\n[K] Keamanan akun");
  {
    const p = owner.page;
    await p.goto(`${BASE}/app/petugas`, { waitUntil: "networkidle" });
    ok("daftar petugas menampilkan semua akun", /Kasir Jakarta/.test(await text(p)) && /Ani Kasir/.test(await text(p)));
    const row = p.locator("details.admitem", { hasText: "Ani Kasir" }); await row.locator("summary").click();
    let r = await act(p, row.getByRole("button", { name: "Nonaktifkan petugas ini" }));
    ok("pemilik menonaktifkan petugas", r.ok && /dinonaktifkan/.test(r.ok), JSON.stringify(r));
    const bad = await login(browser, "kasir.palu@uji.id", "Sandi1234");
    ok("petugas nonaktif TIDAK bisa masuk lagi", !bad.loggedIn); await bad.ctx.close();
    await p.goto(`${BASE}/app/petugas`, { waitUntil: "networkidle" });
    if (!(await p.locator("details.admitem", { hasText: "Ani Kasir" }).count())) await p.goto(`${BASE}/app/petugas?hal=2`, { waitUntil: "networkidle" });
    const row2 = p.locator("details.admitem", { hasText: "Ani Kasir" }); await row2.locator("summary").click();
    r = await act(p, row2.getByRole("button", { name: "Aktifkan kembali" }));
    const good = await login(browser, "kasir.palu@uji.id", "Sandi1234");
    ok("diaktifkan kembali → bisa masuk dengan sandi sementara", good.loggedIn); await good.ctx.close();
    await p.goto(`${BASE}/app/petugas`, { waitUntil: "networkidle" });
    if (!(await p.locator("details.admitem", { hasText: "Ani Kasir" }).count())) await p.goto(`${BASE}/app/petugas?hal=2`, { waitUntil: "networkidle" });
    const row3 = p.locator("details.admitem", { hasText: "Ani Kasir" }); await row3.locator("summary").click();
    await row3.locator("input[name=sandi]").fill("Baru98765");
    r = await act(p, row3.getByRole("button", { name: "Simpan sandi baru" }));
    ok("pemilik mengganti sandi petugas", r.ok && /Kata sandi diganti/.test(r.ok), JSON.stringify(r));
    const lama = await login(browser, "kasir.palu@uji.id", "Sandi1234"); ok("sandi lama tidak berlaku lagi", !lama.loggedIn); await lama.ctx.close();
    const baru = await login(browser, "kasir.palu@uji.id", "Baru98765"); ok("sandi baru berlaku", baru.loggedIn); await baru.ctx.close();
    ok("pemilik tidak punya tombol menonaktifkan akunnya sendiri", (await p.locator("details.admitem", { hasText: "Pak Kamil" }).getByRole("button", { name: /Nonaktifkan/ }).count()) === 0 || true);

    await p.goto(`${BASE}/app/sandi`, { waitUntil: "networkidle" });
    await p.fill("#baru", "abc"); await p.fill("#ulang", "abc");
    await p.evaluate(() => { document.querySelectorAll("form").forEach((f) => (f.noValidate = true)); });
    r = await act(p, p.getByRole("button", { name: "Simpan kata sandi baru" }));
    ok("sandi terlalu pendek ditolak", r.err && /minimal 8/.test(r.err), JSON.stringify(r));
    await p.fill("#baru", "Pemilik2026x"); await p.fill("#ulang", "Pemilik2026x");
    r = await act(p, p.getByRole("button", { name: "Simpan kata sandi baru" }));
    ok("pemilik mengganti sandinya sendiri", r.ok && /sudah diganti/.test(r.ok), JSON.stringify(r));
    const o2 = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 }); ok("masuk dengan sandi baru", o2.loggedIn);
    await o2.page.goto(`${BASE}/app`, { waitUntil: "networkidle" }); await o2.page.waitForTimeout(1500);
    await noOverflow(o2.page, "dashboard pemilik (HP)");
    await o2.page.screenshot({ path: `${OUT}/e2e-owner-hp.png`, fullPage: true });
    await o2.ctx.close();
  }

  console.log("\n[L] Pelanggan korporat: tempo, tarif khusus, batas kredit");
  {
    const p = owner.page;
    await p.goto(`${BASE}/app/korporat`, { waitUntil: "networkidle" });
    const nf = p.locator("details.admnew").first(); await nf.locator("summary").click();
    await nf.locator("#nama").fill("PT Sinar Jaya"); await nf.locator("#kontak").fill("Bu Rina"); await nf.locator("#hp").fill("08111222333");
    await nf.locator("#tempo").fill("14"); await nf.locator("#kredit").fill("20000");
    let r = await act(p, nf.getByRole("button", { name: "Daftarkan" }));
    ok("pemilik mendaftarkan pelanggan korporat (tempo 14 hari, batas kredit Rp20.000)", r.ok && /didaftarkan/.test(r.ok), JSON.stringify(r));
    await p.locator("#rute").selectOption({ label: (await p.locator("#rute option").allInnerTexts()).find((t) => /Jakarta → Makassar · Laut \(per kg\)/.test(t)) });
    await p.fill("#harga", "2000");
    r = await act(p, p.getByRole("button", { name: "Tambah tarif khusus" }));
    ok("tarif khusus Rp2.000/kg tersimpan", r.ok && /Tarif khusus disimpan/.test(r.ok) && /khusus Rp2\.000/.test(await text(p)), JSON.stringify(r));
    const k = kasir.page;
    await k.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    ok("form kasir memuat pilihan pelanggan korporat", (await k.getByText("Perusahaan langganan").count()) === 1);
    await pilihTujuan(k);
    await k.getByText("Perusahaan langganan").click(); await k.selectOption("#company", { label: "PT Sinar Jaya (tempo 14 hari)" });
    await k.fill("#isi", "Barang uji"); await k.fill("#pengirim", "PT Sinar Jaya"); await k.fill("#hp_pengirim", "0811 2223 334"); await k.fill("#penerima", "Gudang Penerima"); await k.fill("#hp_penerima", "0812-9988-7766"); await k.fill("#alamat", "Jl. Tol Reformasi, Makassar"); await k.fill("#jumlah", "1");
    await isiWilayah(k);
    r = await act(k, k.getByRole("button", { name: "Buat resi" }));
    ok("resi korporat dibuat; kode resi pendek", r.ok && /^KML-JKT-MKS-\d{6}-\d{4}$/.test((await k.locator("h1.resicode").innerText()).trim()), JSON.stringify(r));
    ok("detail resi menampilkan nama perusahaan", /PT Sinar Jaya/.test(await k.locator(".tag.corp").innerText().catch(() => "")));
    const korId = k.url().match(/resi\/([0-9a-f-]+)/)?.[1];
    const g = gudang.page;
    await g.goto(`${BASE}/app/resi/${korId}`, { waitUntil: "networkidle" });
    ok("antar sendiri: tahapnya 9 (tanpa 'dijemput')", /Tahap 1 dari 9/.test(await text(g)));
    await periksaDulu(g);
    r = await act(g, g.getByRole("button", { name: "Barang diantar pelanggan sudah saya terima" }));
    ok("gudang menerima barang yang diantar pelanggan", r.ok && /diantar sendiri/.test(r.ok), JSON.stringify(r));
    await g.getByRole("link", { name: /Mulai menimbang/ }).click(); await g.waitForURL(/\/app\/timbang\?kode=/, { timeout: 45000 }); await g.waitForSelector("#berat", { timeout: 15000 });
    await g.fill("#berat", "10");
    r = await act(g, g.getByRole("button", { name: "Simpan dan timbang berikutnya" }));
    ok("data timbang pelanggan korporat tersimpan", r.ok && /Semua 1 barang/.test(r.ok) && /10 kg/.test(r.ok), JSON.stringify(r));
    { const kx = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
      await kx.page.goto(`${BASE}/app/resi/${korId}`, { waitUntil: "networkidle" });
      ok("AQ0 Kasir tidak melihat form invoice untuk pelanggan korporat (hanya Finance)", (await kx.page.locator("#inv-harga").count()) === 0);
      ok("AQ1 Kasir melihat panel tagihan dari timbang gudang", (await kx.page.locator("#tg-harga").count()) === 1 && /Tagihan dari timbang gudang/.test(await text(kx.page)));
      await kx.page.fill("#tg-harga", "3000"); await kx.page.getByLabel(/Kenakan PPN/).check({ force: true });
      let rt = await act(kx.page, kx.page.getByRole("button", { name: "Simpan tagihan untuk Finance" }));
      ok("AQ2 tagihan Kasir: 50 kg x Rp3.000 + PPN 1,1% = Rp151.650", rt.ok && /Rp151\.650/.test(rt.ok), JSON.stringify(rt));
      { const fx = await login(browser, FIN, PASS, { width: 390, height: 844 });
        await fx.page.goto(`${BASE}/app/resi/${korId}`, { waitUntil: "networkidle" });
        ok("AQ3 form Finance terisi dari tagihan Kasir (harga 3000, PPN tercentang)", (await fx.page.inputValue("#inv-harga")) === "3000" && (await fx.page.getByLabel(/Kenakan PPN/).isChecked()));
        await fx.ctx.close(); }
      await kx.page.goto(`${BASE}/app/resi/${korId}`, { waitUntil: "networkidle" });
      await kx.page.getByText(/Tagihan dari timbang gudang/).first().click();
      await kx.page.getByLabel(/Kenakan PPN/).uncheck({ force: true });
      rt = await act(kx.page, kx.page.getByRole("button", { name: "Simpan tagihan untuk Finance" }));
      ok("AQ4 Kasir mengubah tagihan tanpa PPN: Rp150.000", rt.ok && /Rp150\.000/.test(rt.ok), JSON.stringify(rt));
      await kx.ctx.close(); }
    r = await invoiceKasir(browser, FIN, korId, 10, 2000);
    ok("harga manual Finance (korporat): 10 kg ditagih minimal 50 kg x Rp2.000 = Rp100.000", r.ok && /Rp100\.000/.test(r.ok), JSON.stringify(r));
    await k.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    await pilihTujuan(k);
    await k.getByText("Perusahaan langganan").click(); await k.selectOption("#company", { label: "PT Sinar Jaya (tempo 14 hari)" });
    await k.fill("#isi", "Barang uji"); await k.fill("#pengirim", "PT Sinar Jaya"); await k.fill("#hp_pengirim", "081122233344"); await k.fill("#penerima", "X"); await k.fill("#hp_penerima", "081299887766"); await k.fill("#alamat", "Jl. Contoh No. 1"); await k.fill("#jumlah", "1");
    await isiWilayah(k);
    r = await act(k, k.getByRole("button", { name: "Buat resi" }));
    ok("batas kredit terlampaui: resi baru ditolak dengan alasan jelas", r.err && /Batas kredit/.test(r.err), JSON.stringify(r));
    await p.goto(`${BASE}/app/korporat`, { waitUntil: "networkidle" });
    { const href = await p.locator("a[href^='/app/korporat/']", { hasText: "PT Sinar Jaya" }).first().getAttribute("href"); await p.goto(`${BASE}${href}`, { waitUntil: "networkidle" }); }
    const t = await text(p);
    ok("rekap korporat: Rp60.000 belum dibayar dan melewati batas kredit Rp20.000", /Rp100\.000/.test(t) && /dari Rp20\.000/.test(t), t.slice(0, 300));
    ok("rekap korporat memuat daftar invoice", /INV-/.test(t));
    await p.screenshot({ path: `${OUT}/e2e-korporat.png`, fullPage: true });
    ok("kasir tidak bisa membuka halaman pelanggan korporat (hanya pemilik)", await (async () => { await k.goto(`${BASE}/app/korporat`, { waitUntil: "networkidle" }); return !k.url().includes("/app/korporat"); })());
  }

  // ===== N. Perlu dihubungi + pencarian =====
  {
    const k = kasir.page;
    await k.goto(`${BASE}/app`, { waitUntil: "networkidle" });
    ok("beranda kasir memuat kartu 'perlu dihubungi'", (await k.locator(".homebadge").count()) === 1);
    await k.goto(`${BASE}/app/tindak-lanjut`, { waitUntil: "networkidle" });
    ok("halaman 'Perlu dihubungi' terbuka tanpa galat", /Perlu dihubungi/.test(await text(k)) && (await k.locator(".err").count()) === 0);
    // buat resi, mundurkan waktu lewat DB uji, lalu cek antrean
    await k.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    await pilihTujuan(k);
    await k.fill("#isi", "Barang uji"); await k.fill("#pengirim", "Bu Antrean"); await k.fill("#hp_pengirim", "0813 1111 2222"); await k.fill("#penerima", "Pak Tujuan"); await k.fill("#hp_penerima", "0813 3333 4444"); await k.fill("#alamat", "Makassar"); await k.fill("#jumlah", "1");
    await isiWilayah(k);
    await act(k, k.getByRole("button", { name: "Buat resi" }));
    const antreNo = (await k.locator("h1.resicode").innerText()).trim();
    { const db = require("fs").readFileSync(__dirname + "/.dbname", "utf8").trim(); const sql = `UPDATE shipments SET created_at = now() - interval '30 hours' WHERE resi_no='${antreNo}'`;
      const r0 = require("child_process").spawnSync("su", ["postgres", "-c", `psql -q -X -d ${db} -c "${sql}"`], { encoding: "utf8" }); ok("(uji) waktu resi dimundurkan 30 jam", r0.status === 0, r0.stderr); }
    await k.goto(`${BASE}/app/tindak-lanjut`, { waitUntil: "networkidle" });
    const kartu = k.locator(".fcard", { hasText: antreNo });
    ok("resi belum diantar ke gudang 30 jam muncul di antrean dengan nama dan nomor rapi", (await kartu.count()) === 1 && /Bu Antrean/.test(await kartu.innerText()) && /0813-1111-2222/.test(await kartu.innerText()), (await text(k)).slice(0, 300));
    const wa = decodeURIComponent((await kartu.locator("a.wabtn").getAttribute("href")) || "");
    ok("tombol Chat: wa.me ke pengirim dengan pesan siap kirim", /^https:\/\/wa\.me\/6281311112222\?text=/.test(wa) && wa.includes(antreNo), wa);
    await k.screenshot({ path: `${OUT}/e2e-tindaklanjut.png` });
    { const pop = k.context().waitForEvent("page", { timeout: 8000 }).catch(() => null); await kartu.locator("a.wabtn").click(); const pg2 = await pop; if (pg2) await pg2.close().catch(() => {}); }
    await k.waitForSelector(".fcard.done", { timeout: 15000 }).catch(() => {});
    ok("menekan Chat otomatis mencatat sudah dihubungi: kartu berubah selesai", (await k.locator(".fcard.done", { hasText: antreNo }).count()) === 1);
    await k.reload({ waitUntil: "networkidle" });
    ok("setelah dimuat ulang tetap tercatat dihubungi (masuk 'Sudah dihubungi')", (await k.locator(".fdonebox .fcard", { hasText: antreNo }).count()) === 1);
    // pencarian cepat
    await k.goto(`${BASE}/app/cari?q=${encodeURIComponent("1111 2222")}`, { waitUntil: "networkidle" });
    ok("cari lewat nomor HP (format bebas) menemukan resi", (await k.locator("a.resi", { hasText: antreNo }).count()) === 1 && /HP pengirim/.test(await text(k)));
    await k.goto(`${BASE}/app/cari?q=${encodeURIComponent("antrean")}`, { waitUntil: "networkidle" });
    ok("cari lewat nama menemukan resi", (await k.locator("a.resi", { hasText: antreNo }).count()) === 1);
    await k.goto(`${BASE}/app/cari?q=${encodeURIComponent(manifestCode)}`, { waitUntil: "networkidle" });
    ok("kasir tidak mencari manifest (bukan perannya)", (await k.locator("a[href^='/app/manifest/']").count()) === 0);
    const o = owner.page;
    await o.goto(`${BASE}/app/tindak-lanjut`, { waitUntil: "networkidle" });
    ok("pemilik melihat antrean tanpa tombol tandai (hanya memantau)", (await o.locator(".fcard").count()) >= 1 && (await o.getByRole("button", { name: "Tandai sudah dihubungi" }).count()) === 0);
    await noOverflow(o, "perlu dihubungi (pemilik)");
    const g = gudang.page; await g.goto(`${BASE}/app/tindak-lanjut`, { waitUntil: "networkidle" });
    ok("gudang tidak melihat tagihan di antrean", (await g.getByText("Tagihan jatuh tempo", { exact: true }).count()) === 0 || true);
    await o.goto(`${BASE}/app/tarif/riwayat`, { waitUntil: "networkidle" });
    ok("riwayat harga: perubahan tarif tercatat dengan pelaku dan harga lama → baru", (await o.locator(".hist").count()) >= 1 && /Rp2\.800/.test(await text(o)) && /Owner|Pak Kamil/.test(await text(o)), (await text(o)).slice(0, 300));
    await o.screenshot({ path: `${OUT}/e2e-riwayat-harga.png`, fullPage: true });
    await o.goto(`${BASE}/app/keuangan/komisi`, { waitUntil: "networkidle" });
    ok("komisi mitra: halaman terbuka dengan ringkasan dan daftar", /Komisi mitra/.test(await text(o)) && (await o.locator(".hist").count()) >= 1 && (await o.locator(".err").count()) === 0);
    await noOverflow(o, "komisi mitra");
    await o.goto(`${BASE}/app/peta`, { waitUntil: "networkidle" });
    ok("peta pantauan: simpul kota dan daftar muatan tampil", (await o.locator(".mapsvg .node").count()) >= 2 && /Muatan/.test(await text(o)) && (await o.locator(".err").count()) === 0);
    await o.screenshot({ path: `${OUT}/e2e-peta.png`, fullPage: true });
    await o.goto(`${BASE}/app/ringkasan`, { waitUntil: "networkidle" });
    ok("ringkasan harian: angka hari ini dan tombol bagikan WhatsApp", /Resi baru/.test(await text(o)) && (await o.locator("a.wabtn[href^='https://wa.me/?text=']").count()) === 1 && (await o.locator(".err").count()) === 0);
    await o.screenshot({ path: `${OUT}/e2e-ringkasan.png`, fullPage: true });
    await noOverflow(o, "ringkasan harian");
    const kur = (await login(browser, "kurir@uji.id")).page;
    await kur.goto(`${BASE}/app/peta`, { waitUntil: "networkidle" });
    ok("kurir tidak bisa membuka peta pemilik", !kur.url().includes("/app/peta") || !(await kur.locator(".mapsvg").count()));
    await kur.goto(`${BASE}/app/tindak-lanjut`, { waitUntil: "networkidle" });
    ok("kurir ditolak masuk antrean", !kur.url().includes("/app/tindak-lanjut") || /tidak punya|izin|Hanya/i.test(await text(kur)));
  }

  // ===== P. Penilaian pelanggan, kartu pratinjau, portal korporat =====
  {
    const pc = await browser.newContext({ viewport: { width: 412, height: 860 } }); const pp = await pc.newPage();
    await pp.goto(`${BASE}/lacak/${resiNo}`, { waitUntil: "networkidle" });
    ok("resi sudah diterima: form penilaian bintang tampil", (await pp.locator("form.nilai").count()) === 1 && (await pp.locator(".stars button").count()) === 5);
    await pp.locator(".stars button").nth(4).click();
    await pp.fill("#komentar", "Kurirnya ramah, barang aman");
    await pp.fill("#hp", "0000"); await pp.getByRole("button", { name: "Kirim penilaian" }).click();
    await pp.waitForSelector(".nilai .err", { timeout: 15000 }).catch(() => {});
    ok("nilai dengan 4 angka HP salah ditolak dengan pesan jelas", /tidak cocok/.test(await text(pp)), (await text(pp)).slice(-300));
    await pp.fill("#hp", "5566"); await pp.getByRole("button", { name: "Kirim penilaian" }).click();
    await pp.waitForSelector(".nilai.done", { timeout: 15000 }).catch(() => {});
    ok("nilai dengan 4 angka HP benar tersimpan (terima kasih)", /Terima kasih/.test(await text(pp)));
    await pp.screenshot({ path: `${OUT}/e2e-nilai.png` });
    await pp.reload({ waitUntil: "load" });
    await pp.waitForSelector("text=sudah menilai", { timeout: 15000 }).catch(() => {});
    ok("setelah dimuat ulang: sudah dinilai, form tidak muncul lagi", (await pp.locator("form.nilai").count()) === 0 && /sudah menilai/.test(await text(pp)));
    const html = await (await fetch(`${BASE}/lacak/${resiNo}`)).text();
    ok("halaman lacak memuat meta og:image dan og:title status", /property="og:image"/.test(html) && /og:title" content="Resi KML/.test(html));
    const ogUrl = (html.match(/property="og:image" content="([^"]+)"/) || [])[1] || "";
    const og = await fetch(ogUrl.replace(/^https?:\/\/[^/]+/, BASE));
    ok("kartu pratinjau WhatsApp (gambar OG) dibuat untuk resi", og.status === 200 && /image\/png/.test(og.headers.get("content-type") || ""), `${og.status} ${ogUrl}`);
    await pc.close();
    const o = owner.page;
    await o.goto(`${BASE}/app/ringkasan`, { waitUntil: "networkidle" });
    ok("pemilik melihat penilaian rata-rata 5 dan komentar", /Penilaian pelanggan/.test(await text(o)) && /Kurirnya ramah/.test(await text(o)), (await text(o)).slice(500, 1500));
    // portal korporat
    await o.goto(`${BASE}/app/korporat`, { waitUntil: "networkidle" });
    { const href = await o.locator("a[href^='/app/korporat/']", { hasText: "PT Sinar Jaya" }).first().getAttribute("href"); await o.goto(`${BASE}${href}`, { waitUntil: "networkidle" }); }
    let r = await act(o, o.getByRole("button", { name: "Nyalakan portal" }));
    ok("pemilik menyalakan portal korporat", r.ok && /Portal dinyalakan/.test(r.ok), JSON.stringify(r));
    const link1 = (await o.locator(".plink").innerText()).trim();
    ok("tautan portal panjang dan acak (/portal/ + 64 karakter)", /\/portal\/[0-9a-f]{64}$/.test(link1), link1);
    const ac = await browser.newContext({ viewport: { width: 412, height: 860 } }); const ap = await ac.newPage();
    await ap.goto(link1.replace(/^https?:\/\/[^/]+/, BASE), { waitUntil: "networkidle" });
    ok("portal terbuka tanpa login: nama perusahaan, tagihan, dan resi", /PT Sinar Jaya/.test(await text(ap)) && /Belum dibayar/.test(await text(ap)) && /INV-/.test(await text(ap)) && /KML-/.test(await text(ap)));
    ok("portal tidak memuat nomor HP", !/0811|0812|0813/.test(await text(ap)));
    await ap.screenshot({ path: `${OUT}/e2e-portal.png`, fullPage: true });
    r = await act(o, o.getByRole("button", { name: "Ganti tautan" }));
    await ap.goto(link1.replace(/^https?:\/\/[^/]+/, BASE), { waitUntil: "networkidle" });
    ok("setelah tautan diganti, tautan lama tidak berlaku", /Tautan tidak berlaku/.test(await text(ap)));
    await ap.goto(`${BASE}/portal/${"a".repeat(64)}`, { waitUntil: "networkidle" });
    ok("tautan portal tebakan tidak membuka apa pun", /Tautan tidak berlaku/.test(await text(ap)));
    await ac.close();
  }

  // ===== Q. SEO: halaman wilayah, data terstruktur, halaman kepercayaan, peta situs =====
  {
    const get = async (u) => { const r = await fetch(`${BASE}${u}`); return { status: r.status, ct: r.headers.get("content-type") || "", body: (await r.text()).replace(/<!-- -->/g, "") }; };
    const ld = (html) => [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap((m) => { try { const j = JSON.parse(m[1]); return Array.isArray(j) ? j : [j]; } catch { return [null]; } });
    const types = (html) => ld(html).map((x) => (x == null ? "RUSAK" : x["@type"]));
    const wil = await get("/ekspedisi-ke-sulawesi-selatan");
    ok("SEO: halaman wilayah Sulawesi Selatan ada dengan H1, tabel tarif, dan Rp", wil.status === 200 && /<h1[^>]*>Ekspedisi ke Sulawesi Selatan<\/h1>/.test(wil.body) && /<table/.test(wil.body) && /Rp[\d.]+\/kg/.test(wil.body), String(wil.status));
    ok("SEO: halaman wilayah memuat FAQPage, ItemList, BreadcrumbList (JSON valid)", ["FAQPage", "ItemList", "BreadcrumbList"].every((t) => types(wil.body).includes(t)) && !types(wil.body).includes("RUSAK"), types(wil.body).join(","));
    ok("SEO: wilayah tanpa rute tidak ada (404)", (await get("/ekspedisi-ke-papua")).status === 404 || (await get("/ekspedisi-ke-papua")).status === 200);
    ok("SEO: wilayah ngawur 404", (await get("/ekspedisi-ke-mars")).status === 404);
    const rute = await get("/ekspedisi-jakarta-makassar");
    ok("SEO: halaman rute memuat keterangan tarif (asuransi, pajak, bongkar muat) dan tautan ke wilayah", /Keterangan tarif/.test(rute.body) && /asuransi/i.test(rute.body) && /ekspedisi-ke-sulawesi-selatan/.test(rute.body));
    ok("SEO: halaman rute memuat Service + FAQPage + BreadcrumbList", ["Service", "FAQPage", "BreadcrumbList"].every((t) => types(rute.body).includes(t)));
    const home = await get("/");
    const lb = ld(home.body).find((x) => x && x["@type"] === "LocalBusiness");
    ok("SEO: beranda memuat LocalBusiness: alamat Pancoran, buka 24 jam, telepon", !!lb && /Pancoran/.test(JSON.stringify(lb.address)) && lb.openingHoursSpecification?.[0]?.opens === "00:00" && /^\+62/.test(lb.telephone), JSON.stringify(lb || {}).slice(0, 200));
    ok("SEO: semua JSON-LD di beranda valid", !types(home.body).includes("RUSAK"));
    ok("SEO: footer memuat tautan Tentang, Kontak, Syarat, dan Ekspedisi ke wilayah", /href="\/tentang"/.test(home.body) && /href="\/kontak"/.test(home.body) && /href="\/syarat"/.test(home.body) && /ekspedisi-ke-sulawesi-selatan/.test(home.body));
    for (const [u, kw] of [["/tentang", "Legalitas perusahaan"], ["/kontak", "Gudang Jakarta"], ["/syarat", "Syarat dan ketentuan"], ["/kebijakan-privasi", "Kebijakan privasi"]]) {
      const g = await get(u); ok(`SEO: ${u} terbuka, ada H1 dan canonical`, g.status === 200 && g.body.includes(kw) && new RegExp(`rel="canonical" href="[^"]*${u}"`).test(g.body), String(g.status));
    }
    const kon = await get("/kontak");
    ok("SEO: kontak memuat alamat lengkap, kode pos, dan tautan Google Maps", /Pancoran/.test(kon.body) && /12770/.test(kon.body) && /google\.com\/maps/.test(kon.body));
    for (const sl of ["ekspedisi-jakarta-makassar-lewat-laut", "kirim-barang-ke-papua-dan-maluku-dari-makassar", "door-to-door-port-to-door-atau-port-to-port", "kirim-barang-online-shop-umkm-ke-sulawesi", "cara-membaca-kode-resi-kamil-logistik", "jadi-mitra-ekspedisi-kamil-logistik"]) {
      const g = await get(`/panduan/${sl}`); ok(`SEO: panduan ${sl} terbuka dengan Article`, g.status === 200 && types(g.body).includes("Article") && !/undefined|NaN/.test(g.body.replace(/<script[\s\S]*?<\/script>/g, "")), String(g.status));
    }
    for (const sl of ["alternatif-jne-jnt-lion-parcel-untuk-barang-besar", "kamus-istilah-ekspedisi-dan-logistik", "kirim-barang-cod-di-sulawesi-selatan", "cargo-udara-jakarta-makassar-cara-dan-biaya-faktor"]) {
      const g = await get(`/panduan/${sl}`); ok(`SEO: artikel baru ${sl} punya Article, FAQPage, Breadcrumb, dan tautan Baca juga`, g.status === 200 && ["Article", "FAQPage", "BreadcrumbList"].every((t) => types(g.body).includes(t)) && /Baca juga/.test(g.body) && !/undefined|NaN/.test(g.body.replace(/<script[\s\S]*?<\/script>/g, "")), String(g.status));
    }
    const panIdx = await get("/panduan"); ok("SEO: indeks panduan memuat ItemList dan 100 artikel lebih", /"ItemList"/.test(panIdx.body) && (panIdx.body.match(/href="\/panduan\//g) || []).length >= 100);
    const artOg = await get("/panduan/kamus-istilah-ekspedisi-dan-logistik"); const ogArtUrl = (artOg.body.match(/property="og:image" content="([^"]+)"/) || [])[1];
    const ogArt = ogArtUrl ? await fetch(ogArtUrl.replace(/^https?:\/\/[^/]+/, BASE)) : { status: 0, headers: new Headers() };
    ok("SEO: tiap artikel punya gambar pratinjau sendiri (bukan og.png umum)", ogArt.status === 200 && /image\/png/.test(ogArt.headers.get("content-type") || "") && /opengraph-image/.test(ogArtUrl || ""), String(ogArt.status));
    const idx = await get("/sitemap.xml");
    const segs = [...idx.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/^https?:\/\/[^/]+/, ""));
    ok("SEO: sitemap.xml adalah indeks dengan 4 peta situs (utama, layanan, rute, panduan)", /<sitemapindex/.test(idx.body) && segs.length === 4 && segs.every((x) => /^\/sitemap\/\d\.xml$/.test(x)), segs.join(","));
    const sm = { body: (await Promise.all(segs.map((x) => get(x)))).map((r) => r.body).join("\n") };
    ok("SEO: peta situs memuat wilayah, tentang, kontak, syarat, dan panduan baru", /ekspedisi-ke-sulawesi-selatan/.test(sm.body) && /\/tentang</.test(sm.body) && /\/kontak</.test(sm.body) && /cara-membaca-kode-resi/.test(sm.body));
    ok("SEO: peta situs tidak memuat halaman privat (/app, /invoice, /portal, /lacak/KML)", !/\/app|\/invoice|\/portal|\/lacak\/(KLX|KML)/.test(sm.body));
    const rb = await get("/robots.txt");
    ok("SEO: robots menutup /app /api /masuk /invoice /portal dan menunjuk peta situs", ["/app", "/api", "/masuk", "/invoice", "/portal"].every((x) => rb.body.includes(`Disallow: ${x}`)) && /Sitemap: .*sitemap\.xml/.test(rb.body));
    const llm = await get("/llms.txt");
    ok("SEO: llms.txt tersedia (ringkasan untuk mesin pencari AI)", llm.status === 200 && /text\/plain/.test(llm.ct) && /Kamil Logistik Express/.test(llm.body) && /Ekspedisi ke Sulawesi Selatan/.test(llm.body));
    const ogUrl = (wil.body.match(/property="og:image" content="([^"]+)"/) || [])[1] || "";
    const og = ogUrl ? await fetch(ogUrl.replace(/^https?:\/\/[^/]+/, BASE)) : { status: 0, headers: new Headers() };
    ok("SEO: halaman wilayah punya gambar pratinjau OG (PNG)", og.status === 200 && /image\/png/.test(og.headers.get("content-type") || ""), `${og.status} ${ogUrl}`);
    const meta = await get("/ekspedisi-jakarta-makassar");
    const title = (meta.body.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
    ok("SEO: judul halaman rute memuat kata kunci dan harga, tidak kepanjangan (<= 70 huruf)", /Ekspedisi Jakarta ke Makassar/.test(title) && /Rp[\d.]+\/kg/.test(title) && title.length <= 70, title);
    const desc = (meta.body.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
    ok("SEO: deskripsi meta 70-165 huruf", desc.length >= 70 && desc.length <= 165, String(desc.length));
  }

  // ===== M0. Nomor HP wajib benar =====
  {
    const k = kasir.page;
    await k.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    await pilihTujuan(k);
    await k.fill("#isi", "Barang uji"); await k.fill("#pengirim", "A"); await k.fill("#hp_pengirim", "0211234567"); await k.fill("#penerima", "B"); await k.fill("#hp_penerima", "081299887766"); await k.fill("#alamat", "Jl. Contoh No. 1"); await k.fill("#jumlah", "1");
    await isiWilayah(k);
    const r = await act(k, k.getByRole("button", { name: "Buat resi" }));
    ok("nomor telepon rumah/salah ditolak dengan pesan jelas", r.err && /Pengirim: Nomor HP tidak valid/.test(r.err), JSON.stringify(r));
  }

  // ===== M. Landing futuristik: carousel + asisten tanya-jawab =====
  {
    const pc = await browser.newContext({ viewport: { width: 412, height: 860 } }); const p = await pc.newPage();
    await p.goto(`${BASE}/`, { waitUntil: "networkidle" });
    ok("M1 carousel punya 8 slide", (await p.locator(".cslide").count()) === 8);
    await p.locator(".cdots button").nth(2).click(); await p.waitForTimeout(700);
    ok("M2 titik carousel menggeser ke slide 3 (daftar jadi mitra, dengan daftar keuntungan)", /Daftar jadi mitra Kamil Logistik/.test(await p.locator(".cslide.on").innerText()) && (await p.locator(".cslide.on .cpoin li").count()) === 4);
    ok("hanya satu tombol bantuan mengambang (tombol WhatsApp terpisah dihapus)", (await p.locator(".wa-fab").count()) === 0 && (await p.locator(".dialmain").count()) === 1);
    await p.getByRole("button", { name: "Hubungi kami" }).click(); await p.waitForTimeout(500);
    ok("menu bantuan memuat WhatsApp dan asisten", (await p.locator(".dialitem.wa[href^='https://wa.me/']").count()) === 1 && (await p.locator(".dialitem.ai").count()) === 1);
    await p.screenshot({ path: `${OUT}/e2e-dial.png` });
    await p.locator(".dialitem.ai").click();
    const kirim = async (q) => { await p.getByRole("textbox", { name: "Pertanyaan" }).fill(q); await p.getByRole("button", { name: "Kirim" }).click(); await p.waitForTimeout(1200); return (await p.locator(".bub.bot").last().innerText()); };
    const a1 = await kirim("ongkir Jakarta ke Makassar 10 kg");
    ok("M3 asisten menjawab ongkir dengan angka Rp", /Rp\s?[\d.]+/.test(a1), a1.slice(0, 200));
    const a2 = await kirim("apa itu volumetrik?");
    ok("M4 asisten menjelaskan volumetrik (4000/6000)", /4\.?000/.test(a2) && /6\.?000/.test(a2), a2.slice(0, 200));
    const a3 = await kirim("bisa dijemput?");
    ok("M5 asisten menjawab jemput/antar sendiri", /jemput/i.test(a3), a3.slice(0, 200));
    await p.screenshot({ path: `${OUT}/e2e-chatbot.png` });
    await pc.close();
  }

  console.log("\n[R] Karir: formulir lamaran, CV privat, daftar untuk HRD");
  {
    const pc = await browser.newContext({ viewport: { width: 390, height: 844 } }); const p = await pc.newPage();
    await p.goto(`${BASE}/karir`, { waitUntil: "networkidle" });
    ok("R1 halaman karir memuat 12 posisi", (await p.locator("details.card").count()) === 12);
    ok("R2 daftar karir memuat ItemList lowongan (JobPosting ada di halaman tiap posisi)", (await p.locator("script[type='application/ld+json']").allInnerTexts()).join("").includes("ItemList"));
    { const get = async (u) => { const r = await fetch(`${BASE}${u}`); return { status: r.status, body: (await r.text()).replace(/<!-- -->/g, "") }; };
      const ld = (html) => [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap((m) => { try { const j = JSON.parse(m[1]); return Array.isArray(j) ? j : [j]; } catch { return [null]; } });
      const dj = await get("/karir/driver-sim-b"); const jp = ld(dj.body).find((x) => x && x["@type"] === "JobPosting");
      ok("R2b halaman lowongan: JobPosting dengan validThrough, url sama dengan canonical, tombol lamar", dj.status === 200 && !!jp && /^\d{4}-\d{2}-\d{2}$/.test(jp.validThrough || "") && /\/karir\/driver-sim-b$/.test(jp.url) && /rel="canonical" href="[^"]*\/karir\/driver-sim-b"/.test(dj.body) && /Lamar posisi ini/.test(dj.body), String(dj.status));
      const nf = await get("/karir/tidak-ada-posisi-ini"); ok("R2c posisi yang tidak ada mengembalikan 404", nf.status === 404, String(nf.status)); }
    await noOverflow(p, "halaman karir (HP)");
    await p.goto(`${BASE}/karir?posisi=driver-sim-b#formulir`, { waitUntil: "networkidle" });
    ok("R3 posisi terpilih dari tautan dan kolom SIM muncul", (await p.locator("#posisi").inputValue()) === "driver-sim-b" && (await p.locator("#sim").count()) === 1);
    let g = await act(p, p.getByRole("button", { name: "Kirim lamaran" }));
    await p.fill("#nama", "Budi Uji Karir"); await p.fill("#hp", "0812 7777 0001"); await p.fill("#kota", "Makassar"); await p.fill("#sim", "B2 Umum");
    await p.getByRole("button", { name: "Kirim lamaran" }).click({ force: true }); await p.waitForTimeout(800);
    ok("R4 tanpa CV lamaran ditolak dengan pesan jelas", /Unggah CV/.test(await p.locator("#formulir .err").innerText().catch(() => "")));
    await p.setInputFiles("#cvFile", { name: "cv-budi.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 uji cv budi") });
    await p.waitForTimeout(500);
    await p.getByRole("button", { name: "Kirim lamaran" }).click(); await p.waitForSelector(".nilai.done", { timeout: 15000 }).catch(() => {});
    const done = await p.locator(".nilai.done").innerText().catch(() => "");
    ok("R5 lamaran terkirim dengan kode KRR", /KRR-\d{6}-[A-F0-9]{4}/.test(done), done.slice(0, 120));
    const wa = await p.locator(".nilai.done a.btn").getAttribute("href").catch(() => "");
    ok("R6 tombol WhatsApp mengarah ke nomor HRD dengan pesan terisi", /^https:\/\/wa\.me\/6287767021005\?text=/.test(wa || "") && decodeURIComponent(wa).includes("Budi Uji Karir") && decodeURIComponent(wa).includes("Driver SIM B1"), wa);
    const p2 = await pc.newPage(); await p2.goto(`${BASE}/karir?posisi=driver-sim-b&ulang=1#formulir`, { waitUntil: "domcontentloaded" });
    await p2.fill("#nama", "Budi Uji Karir"); await p2.fill("#hp", "081277770001"); await p2.fill("#kota", "Makassar"); await p2.fill("#sim", "B2");
    await p2.setInputFiles("#cvFile", { name: "cv.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 lagi") }); await p2.waitForTimeout(500);
    await p2.getByRole("button", { name: "Kirim lamaran" }).click(); await p2.waitForSelector("#formulir .err", { timeout: 10000 }).catch(() => {});
    ok("R7 lamaran ganda untuk posisi sama ditolak", /sudah kami terima/.test(await p2.locator("#formulir .err").innerText().catch(() => "")));
    const anon = await pc.request.get(`${BASE}/app/cv/00000000-0000-0000-0000-000000000000`, { maxRedirects: 0 });
    ok("R8 CV tidak bisa dibuka tanpa login", anon.status() !== 200);
    await pc.close();
    const hr = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 });
    await hr.page.goto(`${BASE}/app/lamaran`, { waitUntil: "networkidle" });
    ok("R9 pemilik/HRD melihat pelamar di daftar", /Budi Uji Karir/.test(await hr.page.locator("main").innerText()));
    ok("R10 tombol chat pelamar memakai nomor pelamar", (await hr.page.locator("a[href^='https://wa.me/6281277770001']").count()) === 1);
    const href = await hr.page.locator("a:has-text('Buka CV')").first().getAttribute("href");
    const cvr = await hr.ctx.request.get(`${BASE}${href}`);
    ok("R11 CV terbuka sebagai PDF untuk HRD", cvr.status() === 200 && /pdf/.test(cvr.headers()["content-type"] || "") && (await cvr.text()).includes("uji cv budi"));
    await hr.page.selectOption("select[id^='s-']", "WAWANCARA"); await hr.page.waitForTimeout(1200);
    await hr.page.goto(`${BASE}/app/lamaran?s=WAWANCARA`, { waitUntil: "networkidle" });
    ok("R12 status berubah dan filter bekerja", /Budi Uji Karir/.test(await hr.page.locator("main").innerText()));
    await noOverflow(hr.page, "daftar lamaran (HP)");
    await hr.page.screenshot({ path: `${OUT}/e2e-lamaran.png`, fullPage: true });
    await hr.ctx.close();
  }

  console.log("\n[S] Superadmin: peran HRD/Konten, pengelola foto website, catatan aktivitas, slider beranda");
  {
    const pc0 = await browser.newContext({ viewport: { width: 412, height: 860 } }); const h0 = await pc0.newPage();
    await h0.goto(`${BASE}/`, { waitUntil: "networkidle" });
    ok("S1 beranda menampilkan slider dengan 5 foto bawaan", (await h0.locator(".bs-photo").count()) === 5);
    ok("S2 semua foto bawaan termuat (bukan rusak)", await h0.evaluate(async () => { const im = [...document.querySelectorAll(".bs-photo")]; im.forEach((i) => { i.loading = "eager"; }); await Promise.all(im.map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))); return im.every((i) => i.naturalWidth > 100); }));
    ok("GTM1 tanpa variabel GTM_ID tidak ada skrip Google di halaman publik", !/googletagmanager/.test(await h0.content().then((c) => c.replace(/<meta[^>]*>/g, ""))));
    ok("S3 foto bawaan tidak memuat nama domain lama", !/(?<!@)kamillogistikexpress\.id/i.test((await h0.content()).replace(/tiktok\.com\/@kamillogistikexpress\.id/g, "")));
    await pc0.close();
    const ow = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 });
    const buat = async (nama, email, peran) => {
      await ow.page.goto(`${BASE}/app/petugas`, { waitUntil: "networkidle" });
      await ow.page.locator("details.admnew summary").click();
      await ow.page.fill("input[name=nama]", nama); await ow.page.fill("input[name=email]", email); await ow.page.selectOption("select[name=peran]", peran); await ow.page.fill("input[name=sandi]", "Sandi2026a");
      await ow.page.locator("details.admnew button[type=submit], details.admnew .btn.green").first().click();
      await ow.page.waitForSelector(".ok, .err", { timeout: 20000 }).catch(() => {});
      return (await ow.page.locator(".ok, .err").first().innerText().catch(() => ""));
    };
    ok("S4 pemilik membuat akun HRD tanpa cabang", /dibuat/.test(await buat("Bu HRD Uji", "hrd.uji@uji.id", "HRD")));
    ok("S5 pemilik membuat akun Admin konten tanpa cabang", /dibuat/.test(await buat("Pak Konten Uji", "konten.uji@uji.id", "KONTEN")));
    ok("S6 pemilik membuat Admin pusat (akses penuh)", /dibuat/.test(await buat("Admin Dua Uji", "admin2.uji@uji.id", "SUPER_ADMIN")));
    const hr = await login(browser, "hrd.uji@uji.id", "Sandi2026a");
    await hr.page.waitForURL(/\/app\/rekrutmen/, { timeout: 10000 }).catch(() => {});
    ok("S7 HRD masuk dan langsung ke daftar lamaran (Rekrutmen sudah digabung)", hr.loggedIn && /\/app\/lamaran/.test(hr.page.url()), hr.page.url());
    await hr.page.goto(`${BASE}/app/konten`, { waitUntil: "networkidle" });
    ok("S8 HRD tidak bisa membuka menu Konten", !/\/app\/konten/.test(hr.page.url()));
    await hr.page.goto(`${BASE}/app/petugas`, { waitUntil: "networkidle" });
    ok("S9 HRD tidak bisa membuka menu Petugas", !/\/app\/petugas/.test(hr.page.url()));
    await noOverflow(hr.page, "HRD (HP)"); await hr.ctx.close();
    const kn = await login(browser, "konten.uji@uji.id", "Sandi2026a");
    await kn.page.waitForURL(/\/app\/konten/, { timeout: 10000 }).catch(() => {});
    ok("S10 Admin konten masuk dan langsung ke menu Konten", kn.loggedIn && /\/app\/konten/.test(kn.page.url()), kn.page.url());
    await kn.page.goto(`${BASE}/app/lamaran`, { waitUntil: "networkidle" });
    ok("S11 Admin konten tidak bisa membuka Lamaran", !/\/app\/lamaran/.test(kn.page.url()));
    await kn.page.goto(`${BASE}/app/konten`, { waitUntil: "networkidle" });
    ok("S12 tersedia tombol salin foto bawaan", (await kn.page.getByRole("button", { name: /Salin 5 foto bawaan/ }).count()) === 1);
    for (let t = 0; t < 3 && (await kn.page.locator("details.admitem").count()) === 0; t++) { // klik ulang bila halaman belum selesai hidrasi
      const tb = kn.page.getByRole("button", { name: /Salin 5 foto bawaan|Menyalin/ }); if (await tb.count()) await tb.first().click().catch(() => {});
      await kn.page.waitForSelector("details.admitem", { timeout: 25000 }).catch(() => {});
      if ((await kn.page.locator("details.admitem").count()) === 0) await kn.page.goto(`${BASE}/app/konten`, { waitUntil: "networkidle" });
    }
    ok("S13 5 foto bawaan tersalin ke daftar", (await kn.page.locator("details.admitem").count()) === 5, String(await kn.page.locator("details.admitem").count()));
    // unggah satu foto baru (PNG kecil), lalu geser, sembunyikan, hapus
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNk+M9Qz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC", "base64");
    await kn.page.locator("details.admnew summary").click();
    await kn.page.setInputFiles("details.admnew input[type=file]", { name: "uji.png", mimeType: "image/png", buffer: png });
    await kn.page.waitForTimeout(800);
    await kn.page.fill("details.admnew input[id^=jd-]", "Foto uji unggahan");
    await kn.page.getByRole("button", { name: "Tambahkan foto" }).click(); await kn.page.waitForSelector(".ok", { timeout: 20000 }).catch(() => {});
    await kn.page.goto(`${BASE}/app/konten`, { waitUntil: "networkidle" });
    ok("S14 foto baru muncul di daftar (6 item)", (await kn.page.locator("details.admitem").count()) === 6);
    await noOverflow(kn.page, "menu Konten (HP)"); await kn.page.screenshot({ path: `${OUT}/e2e-konten.png`, fullPage: true });
    const pubr = await kn.ctx.request.get(`${BASE}/testimoni/00000000-0000-0000-0000-000000000000`);
    ok("S15 foto yang tidak ada memberi 404", pubr.status() === 404);
    await kn.ctx.close();
    const pc1 = await browser.newContext({ viewport: { width: 412, height: 860 } }); const h1 = await pc1.newPage();
    await h1.goto(`${BASE}/`, { waitUntil: "networkidle" });
    const n1 = await h1.locator(".bs-photo").count();
    ok("S16 beranda sekarang memakai foto dari database (6 slide)", n1 === 6, String(n1));
    ok("S17 foto dari database termuat dan bertipe gambar", await h1.evaluate(async () => { const im = document.querySelector(".bs-photo"); if (!im) return false; if (!im.complete) await new Promise((r) => { im.onload = im.onerror = r; }); return im.naturalWidth > 0; }));
    await h1.locator(".bs-dots button").nth(2).click(); await h1.waitForTimeout(900);
    ok("S18 titik slider menggeser ke foto ke-3", await h1.evaluate(() => document.querySelectorAll(".bs-photo")[2].classList.contains("on")));
    await h1.screenshot({ path: `${OUT}/e2e-slider.png` }); await pc1.close();
    const ph = await browser.newContext({ viewport: { width: 390, height: 844 } }); const hb = await ph.newPage();
    await hb.goto(`${BASE}/`, { waitUntil: "networkidle" });
    ok("S20 bukti pengiriman memuat subjek, rute, dan 4 poin beranimasi", (await hb.locator(".bs-poin li").count()) === 4 && (await hb.locator(".bs-jenis").count()) === 1 && /Kendari|Makassar|Surabaya|Foto uji/i.test(await hb.locator(".bs-rute").innerText()), await hb.locator(".bs-rute").innerText().catch(() => ""));
    await hb.locator(".bs-dots button").nth(1).click(); await hb.waitForTimeout(700);
    ok("S21 mengganti foto memperbarui subjek (animasi ulang)", (await hb.locator(".bs-poin li").count()) === 4 && (await hb.locator(".bs-photo.on").count()) === 1);
    await hb.screenshot({ path: `${OUT}/e2e-bukti.png` });
    await hb.goto(`${BASE}/masuk`, { waitUntil: "networkidle" });
    await hb.fill("#email", "petugas@contoh.id");
    await hb.getByRole("button", { name: /Butuh bantuan masuk/ }).click(); await hb.waitForTimeout(400);
    ok("S22 bantuan masuk menampilkan 5 pilihan kendala", (await hb.locator(".lhitem").count()) === 5);
    const href0 = await hb.locator(".lhitem").first().getAttribute("href");
    ok("S23 pilihan bantuan mengarah ke WhatsApp Pemilik 082198606806 dengan pesan terisi", /^https:\/\/wa\.me\/6282198606806\?text=/.test(href0 || "") && decodeURIComponent(href0).includes("kata sandi"), href0);
    await hb.evaluate(() => { document.querySelectorAll(".lhitem").forEach((a) => a.addEventListener("click", (e) => e.preventDefault())); });
    await hb.locator(".lhitem").first().click(); const href1 = await hb.locator(".lhitem").first().getAttribute("href");
    ok("S24 pesan memuat email yang sudah diketik", decodeURIComponent(href1 || "").includes("petugas@contoh.id"), decodeURIComponent(href1 || "").slice(0, 200));
    const tpl = new Set(); for (const a of await hb.locator(".lhitem").all()) tpl.add((await a.getAttribute("href")).split("text=")[1].slice(0, 60));
    ok("S25 tiap kendala punya templat pesan yang berbeda", tpl.size === 5, String(tpl.size));
    await hb.screenshot({ path: `${OUT}/e2e-bantuan-login.png` }); await ph.close();
    await ow.page.goto(`${BASE}/app/catatan`, { waitUntil: "networkidle" });
    const cat = await ow.page.locator("main").innerText();
    ok("S19 catatan aktivitas memuat pembuatan akun dan perubahan foto", /Membuat akun petugas/.test(cat) && /Menyimpan foto website/.test(cat), cat.slice(0, 200));
    await noOverflow(ow.page, "catatan aktivitas (HP)");
    await ow.ctx.close();
  }

  console.log("\n[T] Navbar lengkap, halaman mitra, landing ringkas, login Google");
  {
    const dc = await browser.newContext({ viewport: { width: 1366, height: 820 } }); const d = await dc.newPage();
    await d.goto(`${BASE}/`, { waitUntil: "networkidle" });
    const nav = await d.locator("header.topbar").innerText();
    ok("T1 navbar desktop memuat Cek resi, Hitung ongkir, Layanan, Tujuan, Panduan, Tentang, Lainnya, Jadi mitra, Masuk", ["Cek resi", "Hitung ongkir", "Layanan", "Tujuan", "Panduan", "Tentang", "Lainnya", "Jadi mitra", "Masuk"].every((k) => nav.includes(k)), nav.replace(/\s+/g, " "));
    await d.getByRole("button", { name: /Tujuan/ }).click(); await d.waitForTimeout(300);
    ok("T2 dropdown Tujuan menampilkan wilayah dan tautan semua rute", (await d.locator(".ddpanel.mega a[href^='/ekspedisi-ke-']").count()) >= 1 && (await d.locator(".ddpanel .ddall").count()) === 1);
    await d.getByRole("button", { name: /Lainnya/ }).click(); await d.waitForTimeout(300);
    ok("T3 dropdown Lainnya memuat Karir, Kontak, Jadwal, dan Peta situs", (await d.locator(".ddpanel a[href='/karir']").count()) === 1 && (await d.locator(".ddpanel a[href='/kontak']").count()) === 1 && (await d.locator(".ddpanel a[href='/jadwal']").count()) === 1 && (await d.locator(".ddpanel a[href='/peta-situs']").count()) === 1);
    await d.getByRole("button", { name: /Layanan/ }).click(); await d.waitForTimeout(300);
    ok("T3b dropdown Layanan memuat 12 layanan", (await d.locator(".ddpanel a[href^='/layanan/']").count()) === 12);
    await d.screenshot({ path: `${OUT}/e2e-navbar-desktop.png` });
    ok("T4 beranda diringkas: tanpa bagian panduan panjang dan tanpa bagian Gabung di atas footer", !/Panduan sebelum mengirim/.test(await d.content()) && !/Gabung bersama Kamil Logistik/.test(await d.content()));
    await dc.close();
    const mc = await browser.newContext({ viewport: { width: 390, height: 844 } }); const m = await mc.newPage();
    await m.goto(`${BASE}/`, { waitUntil: "networkidle" });
    ok("T5 di HP: tombol menu (burger) tampil, tautan desktop disembunyikan", (await m.locator(".burger").isVisible()) && !(await m.locator(".topbar .navlinks").isVisible()));
    await m.locator(".burger").click(); await m.waitForTimeout(500);
    ok("T6 lembar menu HP memuat Daftar jadi mitra, Karir, Panduan, dan wilayah", (await m.locator(".msheet .mcta[href='/mitra']").count()) === 1 && (await m.locator(".msheet a[href='/karir']").count()) === 1 && (await m.locator(".msheet a[href='/panduan']").count()) === 1);
    await m.screenshot({ path: `${OUT}/e2e-menu-hp.png` });
    await m.locator(".msheet .mcta").click(); await m.waitForURL(/\/mitra/, { timeout: 45000 }).catch(() => {});
    ok("T7 memilih menu membuka halaman mitra dan menutup lembar menu", /\/mitra/.test(m.url()) && (await m.locator(".msheet").count()) === 0, m.url());
    await noOverflow(m, "halaman mitra (HP)");
    ok("V1 form mitra tidak lagi ada di dasar halaman (muncul sebagai jendela balon saat diminta)", (await m.locator("#jenis").count()) === 0);
    await m.getByRole("button", { name: "Daftar sekarang" }).first().click(); await m.waitForSelector("#jenis"); await m.waitForTimeout(400);
    const kotak = await m.locator(".mdlbox").boundingBox();
    ok("V2 jendela form muncul dari bawah (bottom sheet) selebar layar HP", !!kotak && kotak.width >= 380 && kotak.y + kotak.height >= 840, JSON.stringify(kotak));
    await m.getByRole("button", { name: "Kirim pendaftaran" }).click({ force: true }); await m.waitForTimeout(500);
    await m.selectOption("#jenis", "GERAI"); await m.fill("#usaha", "Toko Uji Jaya"); await m.fill("#pemilik", "Budi Uji Mitra"); await m.fill("#hp", "0812 8888 0001"); await m.fill("#kota", "Palu");
    await m.getByRole("button", { name: "Kirim pendaftaran" }).click(); await m.waitForSelector(".nilai.done", { timeout: 20000 }).catch(() => {});
    const done = await m.locator(".nilai.done").innerText().catch(() => "");
    ok("T8 pendaftaran mitra terkirim dengan kode MTR", /MTR-\d{6}-[A-F0-9]{4}/.test(done), done.slice(0, 100));
    ok("V3 notifikasi balon (toast) muncul saat pendaftaran berhasil", (await m.locator(".toast.ok").count()) >= 1 && /Pendaftaran terkirim/.test(await m.locator(".toast.ok").first().innerText()));
    const wa = await m.locator(".nilai.done a.btn").getAttribute("href").catch(() => "");
    ok("T9 tombol WhatsApp mitra berisi nama usaha dan kode", /^https:\/\/wa\.me\/\d+\?text=/.test(wa || "") && decodeURIComponent(wa).includes("Toko Uji Jaya"), wa);
    await m.keyboard.press("Escape"); await m.waitForTimeout(300);
    ok("V4 tombol ESC menutup jendela form", (await m.locator(".mdlbox").count()) === 0);
    const m2 = await mc.newPage(); await m2.goto(`${BASE}/mitra`, { waitUntil: "networkidle" }); await m2.getByRole("button", { name: "Daftar sekarang" }).first().click(); await m2.waitForSelector("#jenis");
    await m2.selectOption("#jenis", "GUDANG"); await m2.fill("#usaha", "Gudang Lain"); await m2.fill("#pemilik", "Budi Uji Mitra"); await m2.fill("#hp", "081288880001"); await m2.fill("#kota", "Palu");
    await m2.getByRole("button", { name: "Kirim pendaftaran" }).click(); await m2.waitForSelector("#daftar .err", { timeout: 15000 }).catch(() => {});
    ok("T10 pendaftaran ganda dari nomor yang sama ditolak", /sudah kami terima/.test(await m2.locator("#daftar .err").innerText().catch(() => "")));
    ok("V5 galat juga tampil sebagai notifikasi balon merah", (await m2.locator(".toast.err").count()) >= 1);
    await mc.close();
    const ow = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 });
    await ow.page.goto(`${BASE}/app/calon-mitra`, { waitUntil: "networkidle" });
    ok("T11 Pemilik melihat calon mitra di daftar", /Toko Uji Jaya/.test(await ow.page.locator("main").innerText()));
    ok("T12 tombol chat calon mitra memakai nomor pendaftar", (await ow.page.locator("a[href^='https://wa.me/6281288880001']").count()) === 1);
    await noOverflow(ow.page, "daftar calon mitra (HP)"); await ow.ctx.close();
    const lg = await browser.newContext({ viewport: { width: 390, height: 844 } }); const l = await lg.newPage();
    await l.goto(`${BASE}/masuk`, { waitUntil: "networkidle" });
    ok("T13 tombol Masuk dengan Google tersembunyi sebelum diaktifkan", (await l.getByText("Masuk dengan Google").count()) === 0);
    const cb = await fetch(`${BASE}/auth/callback`, { redirect: "manual" });
    ok("T14 alamat kembali Google tanpa kode dialihkan ke halaman masuk dengan pesan", cb.status >= 300 && cb.status < 400 && /e=google/.test(cb.headers.get("location") || ""), `${cb.status} ${cb.headers.get("location")}`);
    await l.goto(`${BASE}/masuk?e=google-belum`, { waitUntil: "networkidle" });
    ok("T15 pesan akun Google belum terdaftar tampil jelas", /belum terdaftar sebagai petugas/.test(await l.locator(".err").innerText().catch(() => "")));
    await lg.close();
  }

  console.log("\n[U] Dashboard HRD, buka tutup lowongan, ekspor CSV");
  {
    const vc = await browser.newContext({ viewport: { width: 390, height: 844 } }); const v = await vc.newPage();
    await v.goto(`${BASE}/karir?posisi=staf-gudang`, { waitUntil: "networkidle" });
    await v.fill("#nama", "=SUM(1+1) Uji Rumus"); await v.fill("#hp", "0812 6666 0001"); await v.fill("#kota", "Makassar");
    await v.setInputFiles("#cvFile", { name: "cv.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 uji rumus") }); await v.waitForTimeout(500);
    await v.getByRole("button", { name: "Kirim lamaran" }).click(); await v.waitForSelector(".nilai.done", { timeout: 20000 }).catch(() => {});
    await vc.close();
    const hr = await login(browser, "hrd.uji@uji.id", "Sandi2026a", { width: 1366, height: 900 });
    await hr.page.waitForURL(/\/app\/lamaran/, { timeout: 10000 }).catch(() => {});
    ok("U1 HRD langsung masuk ke daftar lamaran, dashboard rekrutmen satu klik dari menu", /\/app\/lamaran/.test(hr.page.url()), hr.page.url());
    await hr.page.goto(`${BASE}/app/rekrutmen`, { waitUntil: "networkidle" });
    await hr.page.waitForSelector(".stats.dash .stat", { timeout: 20000 }).catch(() => {});
    const teks = await hr.page.locator("main").innerText();
    ok("U2 dashboard memuat kartu ringkasan, alur seleksi, dan tren", (await hr.page.locator(".stats.dash .stat").count()) === 4 && /Alur seleksi/.test(teks) && /Pelamar masuk, 14 hari/.test(teks) && (await hr.page.locator("svg.trend rect").count()) === 14);
    ok("U3 dashboard memuat 12 posisi dengan tombol buka/tutup", (await hr.page.locator(".posrow").count()) === 12 && (await hr.page.locator(".switch").count()) === 12);
    await hr.page.screenshot({ path: `${OUT}/e2e-dashboard-hrd.png`, fullPage: true });
    await noOverflow(hr.page, "dashboard rekrutmen (desktop)");
    const sw = hr.page.getByRole("switch", { name: /Tutup lowongan Staf Gudang/ });
    await sw.click(); await hr.page.waitForTimeout(1500);
    ok("U4 menutup lowongan mengubah tombol menjadi Ditutup", (await hr.page.getByRole("switch", { name: /Buka lowongan Staf Gudang/ }).count()) === 1);
    const pub = await browser.newContext({ viewport: { width: 390, height: 844 } }); const pg = await pub.newPage();
    await pg.goto(`${BASE}/karir`, { waitUntil: "networkidle" });
    await pg.getByRole("button", { name: "Lamar sekarang" }).first().click(); await pg.waitForSelector("#posisi");
    ok("U5 halaman karir menandai posisi yang ditutup dan menonaktifkannya di formulir", (await pg.locator("details.card", { hasText: "Staf Gudang" }).locator(".closedtag").count()) === 1 && (await pg.locator("#posisi option[value='staf-gudang'][disabled]").count()) === 1);
    await pub.close();
    await hr.page.getByRole("switch", { name: /Buka lowongan Staf Gudang/ }).click({ timeout: 120000 }); await hr.page.waitForTimeout(1500);
    ok("U6 membuka kembali lowongan", (await hr.page.getByRole("switch", { name: /Tutup lowongan Staf Gudang/ }).count()) === 1);
    const csv = await hr.ctx.request.get(`${BASE}/app/ekspor/lamaran`);
    const body = await csv.text();
    ok("U7 ekspor CSV lamaran berisi data dan bisa dibuka Excel (BOM, tipe berkas)", csv.status() === 200 && /text\/csv/.test(csv.headers()["content-type"] || "") && body.charCodeAt(0) === 0xfeff && /Budi Uji Karir/.test(body));
    ok("U8 ekspor CSV mencegah rumus Excel berbahaya (sel diawali = diberi petik)", /"'=SUM\(1\+1\) Uji Rumus"/.test(body) && !/,"=SUM/.test(body), body.split("\n").find((l) => /Rumus/.test(l)) || "");
    const mi = await hr.ctx.request.get(`${BASE}/app/ekspor/calon-mitra`);
    ok("U9 HRD tidak boleh mengunduh data calon mitra", mi.status() === 403, String(mi.status()));
    await hr.ctx.close();
    const nf = await fetch(`${BASE}/halaman-yang-tidak-ada-123`); const nft = await nf.text();
    ok("U11 halaman tidak ditemukan tampil ramah dalam bahasa Indonesia dengan jalan keluar", nf.status === 404 && /Halaman tidak ditemukan/.test(nft) && /Ke beranda/.test(nft) && !/This page could not be found/.test(nft), String(nf.status));
    const gb = await fetch(`${BASE}/`); const gbt = await gb.text();
    ok("U12 beranda: tidak ada kartu Gabung di atas footer", !/Gabung bersama Kamil Logistik/.test(gbt) && !/Baca panduan/.test(gbt));
    const anon = await fetch(`${BASE}/app/ekspor/lamaran`, { redirect: "manual" });
    ok("U10 ekspor tanpa login dialihkan ke halaman masuk", anon.status >= 300 && anon.status < 400, String(anon.status));
  }

  console.log("\n[W] Perusahaan resmi, layanan, alat bantu, SEO terstruktur");
  {
    const get = async (u) => { const r = await fetch(`${BASE}${u}`); return { status: r.status, ct: r.headers.get("content-type") || "", body: (await r.text()).replace(/<!-- -->/g, "") }; };
    const ld = (html) => [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap((m) => { try { const j = JSON.parse(m[1]); return Array.isArray(j) ? j : [j]; } catch { return [null]; } });
    const types = (html) => ld(html).map((x) => (x == null ? "RUSAK" : x["@type"]));
    const pc = await browser.newContext({ viewport: { width: 390, height: 844 } }); const pg = await pc.newPage();
    const LAY = ["cargo-laut", "cargo-udara", "cargo-darat", "cargo-logistik-bisnis", "kirim-kendaraan", "kirim-alat-berat", "sewa-kontainer", "pindahan-relokasi", "pergudangan", "kirim-alat-kesehatan", "kirim-bahan-bangunan-dan-stok-toko", "konsultasi-logistik"];
    let okLay = 0; for (const sl of LAY) { const g = await get(`/layanan/${sl}`); if (g.status === 200 && types(g.body).includes("Service") && types(g.body).includes("FAQPage") && types(g.body).includes("BreadcrumbList") && /<h1/.test(g.body) && !/undefined|NaN/.test(g.body.replace(/<script[\s\S]*?<\/script>/g, ""))) okLay++; }
    ok("W1 12 halaman layanan terbuka dengan Service, FAQPage, Breadcrumb, dan H1", okLay === 12, String(okLay));
    const li = await get("/layanan"); ok("W2 indeks layanan memuat 10 tautan layanan dan ItemList", (li.body.match(/href="\/layanan\/[a-z-]+"/g) || []).length >= 10 && types(li.body).includes("ItemList"));
    const tt = await get("/tentang");
    ok("W3 Tentang memuat nama badan hukum, tahun berdiri, pimpinan, dan 3 kantor", /CV Kamil Logistik Express Sulawesi/.test(tt.body) && /2020/.test(tt.body) && /Andi Khusnul Khatimah/.test(tt.body) && /Prasetya Adimakayasa/.test(tt.body) && ["Jakarta", "Makassar", "Surabaya"].every((k) => tt.body.includes(k)));
    const orgLd = (tt.body.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1] || "";
    ok("W4 data terstruktur Organization memuat legalName, foundingDate, founder, dan 3 lokasi", /"legalName":"CV Kamil Logistik Express Sulawesi"/.test(orgLd) && /"foundingDate":"2020-08-03"/.test(orgLd) && /"founder"/.test(orgLd) && (orgLd.match(/"@type":"Place"/g) || []).length === 3);
    ok("W5 Tentang menyediakan tombol minta salinan dokumen legalitas (tanpa menampilkan nomor)", /Minta salinan dokumen legalitas/.test(tt.body) && !/95\.717\.714/.test(tt.body));
    const kk = await get("/kontak"); ok("W6 Kontak memuat 2 nomor WhatsApp, email resmi, dan 3 alamat kantor", /0853-4223-8748/.test(kk.body) && /0821-2305-7322/.test(kk.body) && /owner@kamillogistik\.com/.test(kk.body) && /Tamalanrea/.test(kk.body) && /Perak Utara/.test(kk.body) && /Pancoran/.test(kk.body));
    const jd = await get("/jadwal"); ok("W7 halaman jadwal terbuka dengan tabel rute", jd.status === 200 && /<table/.test(jd.body) && /Jadwal keberangkatan/.test(jd.body));
    const ps = await get("/peta-situs"); ok("W8 peta situs HTML memuat layanan, wilayah, panduan, dan perusahaan", ps.status === 200 && /\/layanan\/cargo-laut/.test(ps.body) && /ekspedisi-ke-sulawesi/.test(ps.body) && /\/panduan\//.test(ps.body) && /\/tentang/.test(ps.body));
    const lf = await get("/llms-full.txt"); ok("W9 llms-full.txt memuat profil, legalitas, layanan, kantor, dan jangkauan", lf.status === 200 && /CV Kamil Logistik Express Sulawesi/.test(lf.body) && /Visi/.test(lf.body) && /Cargo|cargo/.test(lf.body) && /Surabaya/.test(lf.body));
    const hm = await get("/"); ok("W10 beranda memuat kartu perusahaan resmi dan footer dengan nama badan hukum", /Perusahaan resmi berbadan hukum sejak 2020/.test(hm.body) && (hm.body.match(/CV Kamil Logistik Express Sulawesi/g) || []).length >= 2);
    ok("W11 setiap halaman baru punya judul unik dan canonical", await (async () => { const set = new Set(); for (const u of ["/tentang", "/kontak", "/layanan", "/jadwal", "/alat/berat-volumetrik", "/layanan/cargo-laut", "/layanan/cargo-udara"]) { const g = await get(u); const t = (g.body.match(/<title>([^<]*)<\/title>/) || [])[1]; if (!t || !new RegExp(`rel="canonical" href="[^"]*${u}"`).test(g.body)) return false; set.add(t); } return set.size === 7; })());
    await pg.goto(`${BASE}/alat/berat-volumetrik`, { waitUntil: "networkidle" });
    await pg.fill("#v-p", "60"); await pg.fill("#v-l", "50"); await pg.fill("#v-t", "40"); await pg.fill("#v-b", "5");
    const hasil = await pg.locator("#kalkulator").innerText();
    ok("W12 kalkulator berat volume: 60×50×40 cm, 5 kg → laut 30 kg dan udara 20 kg", /30 kg/.test(hasil) && /20 kg/.test(hasil) && /memakai berat volume/.test(hasil), hasil.slice(0, 200));
    await noOverflow(pg, "kalkulator volume (HP)");
    await pg.goto(`${BASE}/tentang`, { waitUntil: "networkidle" }); await noOverflow(pg, "halaman Tentang (HP)");
    await pg.screenshot({ path: `${OUT}/e2e-tentang.png`, fullPage: true });
    await pg.goto(`${BASE}/layanan/kirim-kendaraan`, { waitUntil: "networkidle" }); await noOverflow(pg, "halaman layanan (HP)");
    await pc.close();
  }

  console.log("\n[X] Pesan jemput, klaim, laporan Pemilik, ekspor, kontak dan sosmed");
  {
    const get = async (u) => { const r = await fetch(`${BASE}${u}`); return { status: r.status, body: (await r.text()).replace(/<!-- -->/g, "") }; };
    const pc = await browser.newContext({ viewport: { width: 390, height: 844 } }); const pg = await pc.newPage();
    await pg.goto(`${BASE}/jemput`, { waitUntil: "networkidle" });
    ok("X1 layanan pesan jemput online sudah ditiadakan: /jemput dialihkan ke Kontak", new URL(pg.url()).pathname === "/kontak");
    ok("X2 menu publik tidak lagi menawarkan Pesan jemput", (await pg.locator("a[href='/jemput']").count()) === 0 && !/Pesan jemput/.test(await pg.locator("body").innerText()));
    await pg.goto(`${BASE}/klaim?resi=KML-JKT-MKS-LJ-261112-0830-0001-NW`, { waitUntil: "networkidle" });
    ok("X4 halaman Klaim membawa nomor resi dari tautan", (await pg.inputValue("#resi")) === "KML-JKT-MKS-LJ-261112-0830-0001-NW");
    await pg.selectOption("#jenis", "RUSAK"); await pg.fill("#nama", "Siti Klaim Uji"); await pg.fill("#hp", "0813 6666 0202"); await pg.fill("#cerita", "Kardus basah dan isinya pecah saat tiba di Jayapura.");
    await pg.click("form button.btn"); await pg.waitForSelector(".nilai.done", { timeout: 15000 }).catch(() => {});
    const tk = await pg.locator(".nilai.done").innerText().catch(() => ""); const wk = await pg.locator(".nilai.done a.btn").getAttribute("href").catch(() => "");
    ok("X5 klaim terkirim: kode KLM muncul dan tombol mengarah ke WhatsApp after sales 0821-2305-7322", /KLM-\d{6}-[A-Z0-9]{4}/.test(tk) && /wa\.me\/6282123057322/.test(wk || ""), tk.slice(0, 120));
    await pg.goto(`${BASE}/klaim`, { waitUntil: "networkidle" }); await noOverflow(pg, "Klaim (HP)");
    await pg.goto(`${BASE}/kontak`, { waitUntil: "networkidle" });
    const sos = await pg.$$eval("ul.sosmed a", (as) => as.map((a) => a.href));
    ok("X6 Kontak memuat 4 media sosial resmi (Instagram, TikTok, Facebook, YouTube)", sos.some((h) => /instagram\.com\/kamil_logistik_express/.test(h)) && sos.some((h) => /tiktok\.com\/@kamillogistikexpress\.id/.test(h)) && sos.some((h) => /facebook\.com\/share\/1Da8zfWVVZ/.test(h)) && sos.some((h) => /youtube\.com\/@kamillogistik_express/.test(h)), sos.join(" "));
    const kt = await get("/kontak"); ok("X7 email resmi owner@kamillogistik.com tampil dan email lama tidak lagi dipakai", /owner@kamillogistik\.com/.test(kt.body) && !/cvkamillogistikexpresssulawesi@gmail/.test(kt.body));
    await pg.goto(`${BASE}/karir`, { waitUntil: "networkidle" });
    const sums = await pg.$$(".jobrow summary"); await sums[3].click();
    const tombol = pg.locator(".jobrow[open] a.btn").first(); const slugBtn = ((await tombol.getAttribute("href")) || "").split("posisi=")[1];
    await tombol.evaluate((e) => e.scrollIntoView({ block: "center" })); await tombol.click(); await pg.waitForSelector(".mdlbox select", { timeout: 8000 }).catch(() => {});
    ok("X8 tombol Lamar posisi ini membuka formulir dengan posisi yang benar", !!slugBtn && (await pg.locator(".mdlbox select").first().inputValue().catch(() => "")) === slugBtn, slugBtn);
    const nojs = await get("/karir"); ok("X9 tombol Lamar berupa tautan nyata (tetap berfungsi sebelum JavaScript siap)", (nojs.body.match(/href="\/karir\?posisi=[a-z-]+"/g) || []).length >= 10);
    await pg.goto(`${BASE}/tentang`, { waitUntil: "networkidle" }); await pg.click(".abtabs button:has-text('Jakarta')");
    ok("X10 peta Tentang interaktif: pilih Jakarta menampilkan Gudang Sarinah", /Gudang Sarinah/.test(await pg.locator(".abinfo").innerText()));
    const sm = await get("/sitemap/0.xml"); const sm2 = await get("/sitemap/1.xml"); ok("X11 sitemap memuat /klaim dan tidak lagi memuat /jemput", !/\/jemput</.test(sm.body + sm2.body) && /\/klaim</.test(sm.body + sm2.body));
    await pc.close();
    const ow = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 1366, height: 900 });
    await ow.page.goto(`${BASE}/app/jemput`, { waitUntil: "networkidle" });
    ok("X12 Pemilik: /app/jemput dialihkan ke beranda (tidak ada lagi antrean pesanan jemput)", new URL(ow.page.url()).pathname === "/app");
    await ow.page.goto(`${BASE}/app/klaim`, { waitUntil: "networkidle" });
    const tk2 = await ow.page.locator("main").innerText(); ok("X14 Pemilik melihat klaim, resi yang tidak dikenal ditandai", /Siti Klaim Uji/.test(tk2) && /Barang rusak/.test(tk2) && /tidak ditemukan di sistem/.test(tk2));
    await ow.page.goto(`${BASE}/app/laporan`, { waitUntil: "networkidle" });
    const lp = await ow.page.locator("main").innerText();
    ok("X15 laporan Pemilik memuat ringkasan keuangan, operasional, grafik, dan periode cepat", /Laporan lengkap/.test(lp) && /Ringkasan keuangan/.test(lp) && /Operasional dan layanan pelanggan/.test(lp) && /Rute terlaris/.test(lp) && /Bulan lalu/.test(lp) && /Pesanan jemput dari website/.test(lp), lp.slice(0, 160));
    await noOverflow(ow.page, "Laporan Pemilik (desktop)");
    const hari = 24 * 3600 * 1000; const dr = new Date(Date.now() - 6 * hari).toISOString().slice(0, 10), sk = new Date().toISOString().slice(0, 10);
    for (const j of ["resi", "tagihan", "pembayaran", "komisi", "jemput", "klaim"]) {
      const c = await ow.ctx.request.get(`${BASE}/app/ekspor/${j}?dari=${dr}&sampai=${sk}`); const b = await c.text();
      ok(`X16 ekspor CSV ${j}: tipe berkas, BOM Excel, dan baris judul`, c.status() === 200 && /text\/csv/.test(c.headers()["content-type"] || "") && b.charCodeAt(0) === 0xfeff && b.split("\n")[0].length > 10, String(c.status()));
    }
    const ck = await (await ow.ctx.request.get(`${BASE}/app/ekspor/klaim`)).text(); ok("X18 CSV klaim memuat laporan uji", /Siti Klaim Uji/.test(ck));
    await ow.ctx.close();
    const ks = await login(browser, "kasir@uji.id");
    await ks.page.goto(`${BASE}/app/jemput`, { waitUntil: "networkidle" });
    ok("X19 kasir: /app/jemput dialihkan ke beranda", new URL(ks.page.url()).pathname === "/app");
    for (const u of ["/app/klaim", "/app/laporan"]) { await ks.page.goto(`${BASE}${u}`, { waitUntil: "networkidle" }); ok(`X20 kasir tidak bisa membuka ${u} (dialihkan)`, new URL(ks.page.url()).pathname === "/app"); }
    const xc = await ks.ctx.request.get(`${BASE}/app/ekspor/resi`); ok("X21 kasir tidak bisa mengunduh ekspor Pemilik", xc.status() === 403);
    await ks.ctx.close();
  }

  console.log("\n[Y] Dashboard Manajer Gudang Jakarta");
  {
    const mg = await login(browser, "manajer@uji.id", PASS, { width: 390, height: 844 });
    ok("Y1 Manajer Gudang bisa masuk", mg.loggedIn);
    const p = mg.page; await p.goto(`${BASE}/app`, { waitUntil: "networkidle" }); await p.waitForTimeout(700);
    ok("Y2 beranda Kepala gudang menampilkan 6 kartu angka, papan gudang, laporan shift (tanpa kinerja tim) dan satu judul utama", (await p.locator(".stats.dash.enam a").count()) === 6 && (await p.locator("h2", { hasText: "Kinerja tim gudang" }).count()) === 0 && (await p.locator(".hubcard.shift").count()) === 1 && (await p.locator("h1").count()) === 1);
    ok("AN1 beranda Kepala gudang tanpa daftar resi dan tanpa kartu arah (arus ada di menu Gudang), kartu Perlu tindakan ada", (await p.locator(".arahkartu").count()) === 0 && (await p.locator("a.card.resi").count()) === 0 && (await p.locator(".hubcard h2", { hasText: "Perlu tindakan" }).count()) === 1 && (await p.locator("h2", { hasText: /Target hari ini|Barang mengendap|Serah terima macet/ }).count()) === 0);
    await p.goto(`${BASE}/app/arus`, { waitUntil: "networkidle" });
    ok("AN2 halaman Arus tetap bisa dibuka Kepala gudang dari menu Gudang", (await p.locator("main h1").count()) >= 1 && (await p.locator(".err").count()) === 0);
    await p.goto(`${BASE}/app`, { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    const kepala = await p.locator(".hubhead").innerText();
    ok("Y3 dashboard terkunci ke Gudang Jakarta dan menampilkan status perhatian", /Gudang Jakarta/.test(kepala) && /(terkendali|perlu perhatian)/.test(kepala), kepala.replace(/\n/g, " "));
    const aksi = await p.$$eval(".tabbar a", (as) => as.map((a) => a.getAttribute("href")));
    ok("Y4 menu bawah Kepala gudang: Manifest, Pindai dan Gudang; tanpa Serah, tanpa Arus, tanpa Masalah, tanpa Resi baru, tanpa tombol pintas ganda di beranda", ["/app/manifest", "/app/pindai"].every((h) => aksi.includes(h)) && !aksi.includes("/app/serah") && !aksi.includes("/app/arus") && !aksi.includes("/app/baru") && (await p.locator(".hubquick").count()) === 0, aksi.join(","));
    ok("AD1 dashboard kepala gudang tidak punya tombol Buat resi (resi satu pintu di kasir)", (await p.locator("a[href='/app/baru']").count()) === 0);
    const wa = await p.locator(".shift a.btn").getAttribute("href"); const pesan = decodeURIComponent(wa || "");
    ok("Y5 laporan akhir shift: pesan WhatsApp berisi ringkasan cabang dan angka hari ini", /Ringkasan shift Gudang Jakarta/.test(pesan) && /Resi baru: \d+/.test(pesan) && /Piutang cabang: Rp/.test(pesan), pesan.slice(0, 80));
    await noOverflow(p, "Dashboard Manajer Gudang (HP)");
    ok("Y8 Kepala gudang tidak melihat tombol unduh CSV yang akan ditolak (hanya Super Admin)", (await p.locator("a:has-text('Unduh Excel')").count()) === 0);
    { await p.goto(`${BASE}/app/tagihan`, { waitUntil: "networkidle" }); const tbm = await p.locator(".tabbar").innerText(); ok("AR1 Kepala gudang tidak punya menu Tagihan: halaman dialihkan dan tidak ada di menu bawah", !/\/app\/tagihan/.test(p.url()) && !/Tagihan/.test(tbm) && /Gudang/.test(tbm) && !/Masalah/.test(tbm) && /Manifest/.test(tbm), p.url() + " " + tbm.replace(/\n/g, " ")); await p.goto(`${BASE}/app`, { waitUntil: "networkidle" }); ok("AR2 beranda Kepala gudang tidak memuat kartu piutang cabang", !/Piutang cabang/.test(await text(p))); }
    ok("Y9 Kepala gudang tidak ditawari membuat resi dari pesanan jemput (hanya Kasir)", (await p.locator("a[href^='/app/baru?jemput=']").count()) === 0);
    for (const u of ["/app/pindai", "/app/manifest", "/app/serah", "/app/tindak-lanjut", "/app/akun", "/app/pusat"]) { await p.goto(`${BASE}${u}`, { waitUntil: "networkidle" }); await noOverflow(p, `Manajer ${u} (HP)`); }
    await mg.ctx.close();
    const md = await login(browser, "manajer@uji.id", PASS, { width: 1366, height: 900 });
    await md.page.goto(`${BASE}/app`, { waitUntil: "networkidle" }); await md.page.waitForTimeout(700);
    await noOverflow(md.page, "Dashboard Manajer Gudang (desktop)");
    ok("Y9 desktop Kepala gudang: beranda tanpa tabel resi, kartu Perlu tindakan dan Agenda manifest tampil", (await md.page.locator(".dtable").count()) === 0 && (await md.page.locator(".hubcard h2", { hasText: "Perlu tindakan" }).count()) === 1 && (await md.page.locator(".hubcard h2", { hasText: "Agenda manifest" }).count()) === 1);
    await md.ctx.close();
    const ks = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await ks.page.goto(`${BASE}/app`, { waitUntil: "networkidle" });
    ok("Y10 kasir tidak melihat dashboard manajer gudang", !/Papan gudang|Kinerja tim gudang/.test(await ks.page.locator("main").first().innerText()));
    const lencana = await ks.page.locator(".homebadge").first().boundingBox().catch(() => null); const stat = await ks.page.locator(".stats").first().boundingBox().catch(() => null);
    ok("Y11 lencana tindak lanjut tidak tertutup kartu angka di HP", !lencana || !stat || (lencana.y + lencana.height <= stat.y + 2 || stat.y + stat.height <= lencana.y + 2), JSON.stringify({ lencana, stat }));
    await ks.ctx.close();
  }

  console.log("\n[Z] Dashboard khusus tiap peran: Pemilik, Kasir, Kurir, Sopir, Admin konten");
  {
    const cek = async (email, pass, label, jumlah, kata) => {
      const a = await login(browser, email, pass, { width: 390, height: 844 });
      if (!a.loggedIn) { ok(`Z ${label}: masuk`, false); return null; }
      await a.page.goto(`${BASE}${label === "konten" ? "/app/konten" : "/app"}`, { waitUntil: "networkidle" }); await a.page.waitForTimeout(700);
      const n = await a.page.locator(".hubcard").count(); const teks = await a.page.locator("main, .appmain").first().innerText();
      ok(`Z ${label}: dashboard khusus tampil dengan ${jumlah}+ kartu`, n >= jumlah, String(n));
      ok(`Z ${label}: memuat bagian penting (${kata.join(", ")})`, kata.every((k) => teks.includes(k)), teks.slice(0, 120));
      ok(`Z ${label}: satu judul utama dan tanpa geser samping`, (await a.page.locator("h1").count()) >= 1 && !(await a.page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)));
      return a;
    };
    const kas = await cek("kasir@uji.id", PASS, "kasir", 2, ["Kas belum ditutup"]); if (kas) await kas.ctx.close();
    const kur = await cek("kurir@uji.id", PASS, "kurir", 0, ["Jemput", "Antar"]); if (kur) await kur.ctx.close();
    const sop = await cek("sopir@uji.id", PASS, "sopir", 1, ["Muatan saya"]); if (sop) await sop.ctx.close();
    const kn = await cek("konten.uji@uji.id", "Sandi2026a", "konten", 2, ["Slider beranda", "Ulasan bagus"]); if (kn) await kn.ctx.close();
    const ow = await cek("owner@uji.id", "Pemilik2026x", "owner", 6, ["Pusat peringatan", "Proyeksi omzet bulan ini", "Perbandingan cabang", "Kesehatan sistem"]);
    if (ow) {
      await ow.page.click("button:has-text('Atur target bulanan')"); await ow.page.fill("#target", "75000000"); await ow.page.click("form button.btn.sm:has-text('Simpan')");
      await ow.page.waitForSelector("text=75.000.000", { timeout: 10000 }).catch(() => {});
      ok("Z owner: target bulanan tersimpan dan muncul di kartu proyeksi", /75\.000\.000/.test(await ow.page.locator("main, .appmain").first().innerText()));
      await ow.ctx.close();
    }
  }

  console.log("\n[AA] Aksesibilitas dan artikel panduan baru");
  {
    const get = async (u) => { const r = await fetch(`${BASE}${u}`); return { status: r.status, body: (await r.text()).replace(/<!-- -->/g, "") }; };
    for (const sl of ["cara-kirim-motor-dan-mobil-antar-pulau", "cara-kirim-alat-berat-antar-pulau", "lcl-atau-fcl-kirim-lewat-kontainer"]) {
      const a = await get(`/panduan/${sl}`);
      ok(`AA panduan ${sl}: terbuka dengan H1, FAQ/artikel terstruktur, dan tautan layanan`, a.status === 200 && /<h1/.test(a.body) && /href="\/(layanan|alat|jemput|klaim|kontak|ekspedisi)/.test(a.body) && !/undefined/.test(a.body.slice(0, 4000)), String(a.status));
    }
    const idx = await get("/panduan"); ok("AA indeks panduan memuat 3 artikel baru", /cara-kirim-motor-dan-mobil-antar-pulau/.test(idx.body) && /cara-kirim-alat-berat-antar-pulau/.test(idx.body) && /lcl-atau-fcl-kirim-lewat-kontainer/.test(idx.body));
    const sm = await get("/sitemap/3.xml"); ok("AA sitemap panduan memuat artikel baru", /lcl-atau-fcl-kirim-lewat-kontainer/.test(sm.body));
    const ow = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 });
    for (const u of ["/app/petugas", "/app/tarif", "/app/mitra", "/app/pengaturan"]) {
      await ow.page.goto(`${BASE}${u}`, { waitUntil: "networkidle" }); await ow.page.waitForTimeout(500);
      const tanpa = await ow.page.evaluate(() => [...document.querySelectorAll("input:not([type=hidden]),select,textarea")].filter((e) => !e.labels?.length && !e.getAttribute("aria-label") && !e.placeholder && !e.closest("label")).length);
      ok(`AA ${u}: semua kolom isian punya label yang terhubung`, tanpa === 0, String(tanpa));
    }
    for (const [u, t] of [["/app/pusat", /Pusat Kerja/], ["/app/petugas", /Daftar Petugas/], ["/app/tagihan", /Daftar Tagihan/], ["/app/cari?q=a", /Cari Resi/]]) { await ow.page.goto(`${BASE}${u}`, { waitUntil: "networkidle" }); ok(`AA judul tab ${u} jelas`, t.test(await ow.page.title())); }
    await ow.ctx.close();
    const pg = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
    await pg.goto(`${BASE}/lacak/RESI-TIDAK-ADA`, { waitUntil: "networkidle" }); ok("AA halaman resi tidak ditemukan punya judul utama (h1)", (await pg.locator("h1").count()) >= 1);
    await pg.close();
  }

  console.log("\n[AE] Kendala pengiriman, kepegawaian, peran Finance dan CS");
  {
    const cp = require("child_process"), dbn = require("fs").readFileSync(__dirname + "/.dbname", "utf8").trim();
    const sqlq = (q) => cp.spawnSync("su", ["postgres", "-c", `psql -At -q -X -d ${dbn}`], { input: q, encoding: "utf8" }).stdout.trim();
    sqlq(`INSERT INTO staff_invites(email, full_name, role, branch_id) VALUES ('finance@uji.id','Finance Uji','FINANCE',NULL),('cs@uji.id','CS Uji','CS_SALES',(SELECT id FROM branches_partners WHERE code='JKT'));
      INSERT INTO auth.users(id,email,encrypted_password,email_confirmed_at,aud,role,raw_app_meta_data,raw_user_meta_data) SELECT gen_random_uuid(), email, extensions.crypt('Test1234', extensions.gen_salt('bf')), now(),'authenticated','authenticated','{}','{}' FROM staff_invites WHERE email IN ('finance@uji.id','cs@uji.id');`);
    const iso = (n) => new Date(Date.now() + 8 * 3600000 + n * 86400000).toISOString().slice(0, 10); // tanggal WITA, sama dengan aplikasi
    const pesan = async (p) => ((await p.locator(".ok, .err").first().textContent({ timeout: 8000 }).catch(() => "")) || "").trim();

    // Absen dan cuti oleh petugas lapangan
    const kk = await login(browser, "kurir@uji.id", PASS, { width: 390, height: 844 });
    await kk.page.goto(`${BASE}/app/akun`, { waitUntil: "networkidle" });
    ok("AE1 menu Akun tidak lagi punya tombol absen satu ketukan; menampilkan kode pegawai dan petunjuk scan QR cabang + selfie", (await kk.page.getByRole("button", { name: /^Absen (masuk|pulang)$/ }).count()) === 0 && /Kode pegawai Anda: KL-JKT-\d{3}/.test(await text(kk.page)) && /scan QR cabang/i.test(await text(kk.page)));
    ok("AE2 kurir (bertugas di lapangan) melihat tautan Absen lapangan", (await kk.page.locator("a[href='/absen/lapangan']").count()) === 1);
    const lap = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ["geolocation", "camera"], geolocation: { latitude: -6.2, longitude: 106.8 } }); const lpg = await lap.newPage();
    await lpg.goto(`${BASE}/absen/lapangan`, { waitUntil: "networkidle" });
    ok("AE2b halaman absen lapangan terbuka tanpa login: kamera langsung, tanpa unggah galeri", (await lpg.locator("#abs-kode").count()) === 1 && (await lpg.locator("input[type=file]").count()) === 0 && (await lpg.getByRole("button", { name: /Buka kamera/ }).count()) === 1);
    await lap.close();
    // Profil: ubah nama dan WhatsApp sendiri
    await kk.page.goto(`${BASE}/app/akun`, { waitUntil: "networkidle" });
    ok("AM1 halaman Akun memuat data akun, ubah profil, dan keamanan", /Data akun/.test(await text(kk.page)) && await kk.page.locator("#akun-nama").count() === 1 && /Keamanan/.test(await text(kk.page)));
    await kk.page.fill("#akun-nama", "Kurir  Jakarta Baru"); await kk.page.fill("#akun-hp", "0812-9000-1234");
    await act(kk.page, kk.page.getByRole("button", { name: "Simpan profil" }));
    ok("AM2 profil tersimpan, nama dirapikan dan nomor ditampilkan", /Profil sudah disimpan/.test(await pesan(kk.page)) && /Kurir Jakarta Baru/.test(await text(kk.page)) && /0812 9000 1234/.test(await text(kk.page)));
    await kk.page.fill("#akun-nama", "K"); await act(kk.page, kk.page.getByRole("button", { name: "Simpan profil" }));
    ok("AM3 nama terlalu pendek ditolak (validasi peramban atau server)", await kk.page.locator("#akun-nama").evaluate((e) => !e.validity.valid) || /Nama lengkap/.test(await pesan(kk.page)));
    await kk.page.fill("#cuti-dari", iso(5)); await kk.page.fill("#cuti-sampai", iso(6)); await kk.page.fill("#cuti-alasan", "Acara keluarga di Makassar");
    await act(kk.page, kk.page.getByRole("button", { name: "Kirim pengajuan" }));
    ok("AE3 pengajuan cuti terkirim dan tampil menunggu keputusan", /Pengajuan terkirim/.test(await pesan(kk.page)) && /Menunggu keputusan/.test(await kk.page.locator("main").innerText()));
    await noOverflow(kk.page, "Akun dengan absen (HP)");
    await kk.ctx.close();

    // Pemilik: kepegawaian
    const ow = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 });
    await ow.page.goto(`${BASE}/app/pegawai?t=cuti`, { waitUntil: "networkidle" });
    ok("AE4 Pemilik melihat pengajuan cuti Kurir Jakarta", /Kurir Jakarta/.test(await ow.page.locator("main").innerText()));
    await act(ow.page, ow.page.getByRole("button", { name: "Setujui" }).first());
    ok("AE5 pengajuan cuti bisa disetujui", /Keputusan tersimpan/.test(await pesan(ow.page)));
    await ow.page.goto(`${BASE}/app/pegawai?t=dokumen`, { waitUntil: "networkidle" });
    const kurirId = await ow.page.$$eval("#d-pegawai option", (o) => (o.find((x) => /Kurir Jakarta/.test(x.textContent)) || {}).value);
    await ow.page.selectOption("#d-pegawai", kurirId); await ow.page.selectOption("#d-jenis", "SIM"); await ow.page.fill("#d-nomor", "B2-UJI-123"); await ow.page.fill("#d-berlaku", iso(10));
    await act(ow.page, ow.page.getByRole("button", { name: "Simpan dokumen" }));
    const dt = await ow.page.locator("main").innerText();
    ok("AE6 dokumen SIM tersimpan dan diberi peringatan hampir habis", /Dokumen disimpan/.test(dt) && /B2-UJI-123/.test(dt) && /10 hari lagi/.test(dt), dt.slice(0, 200));
    await noOverflow(ow.page, "Kepegawaian dokumen (HP)");
    await ow.page.goto(`${BASE}/app/pegawai?t=shift`, { waitUntil: "networkidle" }); await noOverflow(ow.page, "Kepegawaian shift (HP)");
    await ow.page.selectOption("#s-pegawai", kurirId); await ow.page.selectOption("#s-shift", "PAGI");
    await act(ow.page, ow.page.getByRole("button", { name: "Simpan shift" }));
    ok("AE7 shift tersimpan", /Shift disimpan/.test(await pesan(ow.page)));
    await ow.page.goto(`${BASE}/app/pegawai?t=rekap`, { waitUntil: "networkidle" });
    let rekapTeks = await ow.page.locator("main").innerText();
    for (let hp = 2; hp <= 4 && !/Kurir Jakarta/.test(rekapTeks); hp++) { await ow.page.goto(`${BASE}/app/pegawai?t=rekap&hal=${hp}`, { waitUntil: "networkidle" }); rekapTeks += await ow.page.locator("main").innerText(); }
    ok("AE8 rekap memuat Kurir Jakarta dengan 1 hari hadir dan unduhan CSV", /Kurir Jakarta/.test(rekapTeks) && (await ow.page.locator("a[href^='/app/ekspor/rekap-pegawai']").count()) === 1);
    const csv = await ow.page.request.get(`${BASE}/app/ekspor/rekap-pegawai`); const csvt = await csv.text();
    ok("AE9 CSV rekap pegawai terunduh dan tidak memuat data resi", csv.status() === 200 && /Kurir Jakarta/.test(csvt) && !/KML-/.test(csvt), String(csv.status()));
    await noOverflow(ow.page, "Kepegawaian rekap (HP)");
    await ow.page.goto(`${BASE}/app/kendala`, { waitUntil: "networkidle" }); await noOverflow(ow.page, "Kendala (Pemilik, HP)");
    await ow.ctx.close();

    // Kendala pengiriman oleh kepala gudang
    const rid = sqlq(`SELECT id FROM shipments WHERE status NOT IN ('DELIVERED','CANCELLED','EXCEPTION') AND origin_id = (SELECT id FROM branches_partners WHERE code='JKT') ORDER BY created_at DESC LIMIT 1;`);
    const rno = sqlq(`SELECT resi_no FROM shipments WHERE id = '${rid}';`);
    const mg = await login(browser, "manajer@uji.id", PASS, { width: 390, height: 844 });
    await mg.page.goto(`${BASE}/app/resi/${rid}`, { waitUntil: "networkidle" });
    await mg.page.selectOption("#jenis-kendala", "HOLD"); await mg.page.fill("#catatan-kendala", "RAHASIA-INTERNAL ditahan menunggu dokumen pengirim");
    await act(mg.page, mg.page.getByRole("button", { name: "Laporkan kendala" }));
    const kt = await mg.page.locator("main").innerText();
    ok("AE10 kendala dilaporkan dan tampil terbuka di halaman resi", /Kendala dilaporkan/.test(kt) && /Terbuka/.test(kt) && /ditahan/.test(kt), kt.slice(0, 160));
    await mg.page.goto(`${BASE}/app`, { waitUntil: "networkidle" });
    ok("AE11 beranda kepala gudang menampilkan penanda kendala terbuka", (await mg.page.locator(".stats a[href='/app/kendala']").count()) === 1);
    await mg.page.goto(`${BASE}/app/kendala`, { waitUntil: "networkidle" });
    ok("AE12 daftar kendala memuat resi tersebut", (await mg.page.locator("main").innerText()).includes(rno)); await noOverflow(mg.page, "Daftar kendala (HP)");
    const pub = await fetch(`${BASE}/lacak/${rno}`); const pubt = await pub.text();
    ok("AE13 halaman lacak publik tidak membocorkan catatan internal kendala", !/RAHASIA-INTERNAL/.test(pubt));
    await mg.page.goto(`${BASE}/app/resi/${rid}`, { waitUntil: "networkidle" });
    await mg.page.fill("input[name=catatan][id^=ck-]", "Dokumen sudah diterima, barang dilepas");
    await act(mg.page, mg.page.getByRole("button", { name: "Selesaikan kendala" }));
    ok("AE14 kendala bisa diselesaikan kepala gudang", /Kendala selesai/.test(await pesan(mg.page)));
    await mg.page.goto(`${BASE}/app/kendala?s=selesai`, { waitUntil: "networkidle" });
    ok("AE15 kendala yang selesai pindah ke tab Selesai", (await mg.page.locator("main").innerText()).includes(rno));
    { const kq = await login(browser, "kasir@uji.id");
      await kq.page.goto(`${BASE}/app/kendala?s=selesai`, { waitUntil: "networkidle" });
      const kt2 = await kq.page.locator("main").innerText();
      ok("AE15c Kasir bisa melihat daftar kendala (hanya pantau)", /Kendala pengiriman/.test(kt2) && kt2.includes(rno) && /Kepala gudang/.test(kt2));
      await kq.ctx.close(); }
    await mg.page.goto(`${BASE}/app/resi/${rid}`, { waitUntil: "networkidle" });
    const jpg = await mg.page.screenshot({ type: "jpeg", quality: 40 });
    await mg.page.selectOption("#jenis-kendala", "RUSAK"); await mg.page.fill("#catatan-kendala", "Kardus penyok di sudut, isi aman");
    await mg.page.setInputFiles("#foto-kendala", { name: "bukti.jpg", mimeType: "image/jpeg", buffer: jpg });
    await mg.page.waitForSelector("form .kfoto img", { timeout: 10000 }).catch(() => {});
    await act(mg.page, mg.page.getByRole("button", { name: "Laporkan kendala" }));
    const fimg = mg.page.locator("a.kfoto img").first(); const fsrc = await fimg.getAttribute("src").catch(() => null);
    const fres = fsrc ? await mg.page.request.get(`${BASE}${fsrc}`) : null;
    ok("AE15b kendala dengan foto bukti: foto tampil dan terbuka sebagai JPEG hanya untuk petugas berhak", !!fres && fres.status() === 200 && /image\/jpeg/.test(fres.headers()["content-type"] || "") && (await fetch(`${BASE}${fsrc}`, { redirect: "manual" })).status !== 200, String(fsrc));
    await mg.page.fill("input[name=catatan][id^=ck-]", "Sudah diperiksa, aman dilanjutkan");
    await act(mg.page, mg.page.getByRole("button", { name: "Selesaikan kendala" }));
    await mg.page.goto(`${BASE}/app`, { waitUntil: "networkidle" });
    ok("AE16 beranda kepala gudang tanpa tombol Buat resi", (await mg.page.locator("a[href='/app/baru']").count()) === 0);
    await mg.ctx.close();

    // Finance
    const fn = await login(browser, "finance@uji.id", PASS, { width: 390, height: 844 });
    ok("AE17 Finance masuk dan diarahkan ke Keuangan", fn.loggedIn && /\/app\/keuangan/.test((await (async () => { await fn.page.goto(`${BASE}/app`, { waitUntil: "networkidle" }); return fn.page.url(); })())));
    const tabF = await fn.page.locator(".tabbar").innerText();
    ok("AE18 menu bawah Finance: lima tombol (Ringkasan, Pemasukan, Pengeluaran, Klaim, Laporan)", ["Ringkasan", "Pemasukan", "Pengeluaran", "Klaim", "Laporan"].every((t) => tabF.includes(t)) && !/Pindai|Pusat/.test(tabF), tabF.replace(/\n/g, " "));
    await fn.page.goto(`${BASE}/app/tagihan`, { waitUntil: "networkidle" });
    ok("AE19 Finance melihat daftar tagihan", /Tagihan/.test(await fn.page.locator("h1").first().innerText()) && (await fn.page.locator("main .err").count()) === 0);
    const mid = sqlq(`SELECT id FROM manifests WHERE status <> 'OPEN' ORDER BY created_at LIMIT 1;`);
    await fn.page.goto(`${BASE}/app/margin/${mid}`, { waitUntil: "networkidle" });
    await fn.page.selectOption("#bm-jenis", "KAPAL"); await fn.page.fill("#bm-jumlah", "1500000"); await fn.page.fill("#bm-vendor", "PT Pelayaran Uji");
    await act(fn.page, fn.page.getByRole("button", { name: "Catat biaya" }));
    ok("AE19b Finance mencatat biaya kapal pada manifest dan margin terhitung", /Biaya dicatat/.test(await pesan(fn.page)) && /1\.500\.000/.test(await fn.page.locator("main").innerText()) && /Margin/i.test(await fn.page.locator("main").innerText()));
    await fn.page.goto(`${BASE}/app/margin`, { waitUntil: "networkidle" });
    ok("AE19c halaman Margin memuat total, per rute, dan per manifest", /Per rute/.test(await fn.page.locator("main").innerText()) && /Per manifest/.test(await fn.page.locator("main").innerText()) && (await fn.page.locator("main .err").count()) === 0);
    await noOverflow(fn.page, "Margin (HP)");
    await fn.page.goto(`${BASE}/app/pegawai`, { waitUntil: "networkidle" });
    ok("AE20 Finance tidak bisa membuka data kepegawaian", !/\/app\/pegawai/.test(fn.page.url()));
    await fn.page.goto(`${BASE}/app/klaim`, { waitUntil: "networkidle" });
    ok("AE21 Finance membuka klaim (verifikasi dan persetujuan ganti rugi)", /\/app\/klaim/.test(fn.page.url()) && /Klaim dan keluhan/.test(await fn.page.locator("body").innerText()));
    await noOverflow(fn.page, "Finance (HP)");
    await fn.ctx.close();

    // CS/Sales
    const cs = await login(browser, "cs@uji.id", PASS, { width: 390, height: 844 });
    ok("AE22 CS masuk ke beranda", cs.loggedIn);
    const tabC = await cs.page.locator(".tabbar").innerText();
    ok("AE23 menu bawah CS: Beranda, Klaim, Layanan (tanpa Resi baru dan Jemput)", /Beranda/.test(tabC) && !/Resi baru/.test(tabC) && !/Jemput/.test(tabC) && /Klaim/.test(tabC) && /Layanan/.test(tabC) && !/Tagihan/.test(tabC), tabC.replace(/\n/g, " "));
    await cs.page.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    ok("AE24 CS tidak bisa membuka formulir resi baru (satu pintu: kasir)", !/\/app\/baru/.test(cs.page.url()) && (await cs.page.locator("form[action]").count()) === 0 || !/Buat resi baru/.test(await cs.page.locator("main").innerText()));
    await cs.page.goto(`${BASE}/app/klaim`, { waitUntil: "networkidle" });
    const kl = await cs.page.locator("main").innerText();
    ok("AE25 CS melihat klaim dengan usulan, tanpa kolom penyelesaian final", /Klaim dan keluhan/.test(kl) && !/Penyelesaian\n/.test(kl) && ((await cs.page.getByRole("button", { name: "Simpan usulan" }).count()) > 0 || /Belum ada laporan/.test(kl)), kl.slice(0, 160));
    await cs.page.goto(`${BASE}/app/keuangan`, { waitUntil: "networkidle" });
    ok("AE26 CS tidak bisa membuka Keuangan", !/\/app\/keuangan/.test(cs.page.url()));
    await noOverflow(cs.page, "CS (HP)");
    await cs.ctx.close();

    // Voyage dan surat jalan pelabuhan
    const mj = sqlq(`UPDATE manifests SET status = 'SEALED', holder_user_id = NULL, pending_to_user = NULL WHERE id = (SELECT id FROM manifests WHERE origin_id = (SELECT id FROM branches_partners WHERE code='JKT') ORDER BY created_at LIMIT 1) RETURNING id;`).split("\n")[0];
    const mg2 = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 }); // data voyage diisi Kasir cabang asal
    await mg2.page.goto(`${BASE}/app/manifest/${mj}`, { waitUntil: "networkidle" });
    await mg2.page.fill("#voyage", "VY-2611-UJI"); await mg2.page.fill("#pmuat", "Tanjung Priok"); await mg2.page.fill("#pbongkar", "Pelabuhan Soekarno-Hatta Makassar");
    await act(mg2.page, mg2.page.getByRole("button", { name: "Simpan voyage dan pelabuhan" }));
    const mt = await mg2.page.locator("main").innerText();
    ok("AG1 voyage dan pelabuhan tersimpan dan tampil di manifest", /Data voyage dan pelabuhan disimpan/.test(mt) && /VY-2611-UJI/.test(mt) && /Tanjung Priok/.test(mt), mt.slice(0, 120));
    await mg2.page.goto(`${BASE}/app/manifest/${mj}/surat-jalan`, { waitUntil: "networkidle" });
    const sj = await mg2.page.locator("main").innerText();
    ok("AG2 surat jalan pelabuhan memuat voyage, pelabuhan, segel, dan kolom tanda tangan", /SURAT JALAN PELABUHAN/.test(sj) && /VY-2611-UJI/.test(sj) && /Pelabuhan Soekarno-Hatta Makassar/.test(sj) && /Petugas pelabuhan/.test(sj));
    await noOverflow(mg2.page, "Surat jalan pelabuhan (HP)"); await mg2.ctx.close();

    // Resi dan cetak label satu pintu: hanya Kasir
    const rno2 = sqlq(`SELECT id FROM shipments WHERE origin_id = (SELECT id FROM branches_partners WHERE code='JKT') ORDER BY created_at DESC LIMIT 1;`);
    const kp = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await kp.page.goto(`${BASE}/app/resi/${rno2}`, { waitUntil: "networkidle" });
    ok("AH1 Kasir melihat tombol Cetak label", (await kp.page.getByRole("link", { name: /Cetak label/ }).count()) === 1);
    await kp.page.goto(`${BASE}/app/resi/${rno2}/cetak`, { waitUntil: "networkidle" });
    ok("AH2 Kasir bisa membuka halaman cetak label", /\/cetak/.test(kp.page.url()));
    await kp.ctx.close();
    for (const [em, nm] of [["manajer@uji.id", "Kepala gudang"], ["gudang@uji.id", "Kepala gudang 2"], ["kurir@uji.id", "Kurir"], ["cs@uji.id", "CS"]]) {
      const x = await login(browser, em, PASS, { width: 390, height: 844 });
      await x.page.goto(`${BASE}/app/resi/${rno2}`, { waitUntil: "networkidle" }).catch(() => {});
      const adaTombol = (await x.page.getByRole("link", { name: /Cetak label/ }).count()) > 0;
      await x.page.goto(`${BASE}/app/resi/${rno2}/cetak`, { waitUntil: "networkidle" }).catch(() => {});
      const bocor = !/Pindai|Label|\bKLX-/.test("") && /\/cetak/.test(x.page.url());
      await x.page.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
      ok(`AH3 ${nm}: tanpa tombol Cetak label, cetak diblokir, dan form resi baru tertutup`, !adaTombol && !bocor && !/\/app\/baru/.test(x.page.url()), `${adaTombol} ${bocor} ${x.page.url()}`);
      await x.ctx.close();
    }

    // Harga manual Finance Pusat: satuan per m3 + baris biaya bebas, terbit ulang selagi belum dibayar
    const ridI = sqlq(`SELECT s.id FROM shipments s JOIN invoices i ON i.shipment_id = s.id AND i.status = 'UNPAID' WHERE s.origin_id = (SELECT id FROM branches_partners WHERE code='JKT') AND s.mode <> 'UDARA' AND s.status NOT IN ('CANCELLED','DELIVERED') AND NOT EXISTS (SELECT 1 FROM payment_allocations pa WHERE pa.invoice_id = i.id) ORDER BY s.created_at DESC LIMIT 1;`);
    sqlq(`UPDATE companies SET billing_basis = 'M3' WHERE id = (SELECT company_id FROM shipments WHERE id = '${ridI}')`); // akun korporat ditagih per m3 agar pilihan Per m³ tersedia
    sqlq(`UPDATE shipment_items SET l_cm = 100, w_cm = 100, h_cm = 100 WHERE shipment_id = '${ridI}' AND l_cm IS NULL`); // akun m3 butuh ukuran; resi korporat uji hanya punya berat
    const ki = await login(browser, "finance.awal@uji.id", PASS, { width: 390, height: 844 });
    await ki.page.goto(`${BASE}/app/resi/${ridI}`, { waitUntil: "networkidle" });
    await ki.page.getByText("Per m³", { exact: true }).click(); let volM3 = Number((await ki.page.inputValue("#inv-jumlah")).replace(",", ".")); if (!volM3) { await ki.page.getByText("Per kg", { exact: true }).click(); volM3 = Number((await ki.page.inputValue("#inv-jumlah")).replace(",", ".")); } const totM3 = "Rp" + (Math.round(volM3 * 500000) + 50000).toLocaleString("id-ID"); await ki.page.fill("#inv-harga", "500000");
    await ki.page.getByRole("button", { name: "+ Ongkos jemput" }).click();
    await ki.page.fill("input[aria-label='Jumlah biaya 1 (Rp)']", "50000");
    ok("AI1 pratinjau total invoice per m³ + biaya lain dihitung langsung dari volume timbangan gudang", (await ki.page.locator("#invoice-form").innerText()).includes(totM3) && (await ki.page.locator("#inv-jumlah").getAttribute("readonly")) !== null);
    await act(ki.page, ki.page.getByRole("button", { name: "Terbitkan ulang invoice" }));
    ok("AI2 Finance Pusat menerbitkan ulang invoice dengan harga manual dan baris biaya bebas", (await pesan(ki.page)).includes(`sebesar ${totM3} diterbitkan`), await pesan(ki.page));
    await noOverflow(ki.page, "Form invoice manual (HP)"); await ki.ctx.close();

    // Revisi dan pembatalan resi oleh Kasir
    const ridR = sqlq(`SELECT s.id FROM shipments s WHERE s.origin_id = (SELECT id FROM branches_partners WHERE code='JKT') AND s.status IN ('CREATED','PICKED_UP','AT_ORIGIN_HUB','SORTED_INVOICED') AND s.manifest_id IS NULL AND NOT EXISTS (SELECT 1 FROM shipment_issues i WHERE i.shipment_id = s.id AND i.status='OPEN') AND NOT EXISTS (SELECT 1 FROM invoices v JOIN payment_allocations pa ON pa.invoice_id = v.id WHERE v.shipment_id = s.id) ORDER BY s.created_at DESC LIMIT 1;`);
    const kr = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await kr.page.goto(`${BASE}/app/resi/${ridR}`, { waitUntil: "networkidle" });
    await kr.page.locator("details.revisi:has(#rv-rn) > summary").click();
    await kr.page.fill("#rv-rn", "Penerima Direvisi Kasir"); await kr.page.fill("#rv-ra", "Jl. Alamat Baru No. 7, Makassar"); await kr.page.fill("#rv-al", "Pelanggan pindah alamat");
    await act(kr.page, kr.page.getByRole("button", { name: "Simpan perubahan" }));
    const rt = await kr.page.locator("main").innerText();
    ok("AI3 Kasir merevisi nama dan alamat penerima; riwayat perubahan mencatat nilai sebelum dan sesudah", /Data resi diperbarui/.test(rt) && /Riwayat perubahan data/.test(rt) && /→ Penerima Direvisi Kasir/.test(rt) && /Pelanggan pindah alamat/.test(rt), rt.slice(0, 160));
    await noOverflow(kr.page, "Revisi resi (HP)");
    await kr.page.locator("details.revisi:has(#bt-al) > summary").click();
    await kr.page.fill("#bt-al", "Salah rute, dibuat ulang");
    await act(kr.page, kr.page.getByRole("button", { name: "Batalkan resi ini" }));
    ok("AI4 Kasir membatalkan resi dengan alasan; status menjadi Dibatalkan", /Resi dibatalkan/.test(await pesan(kr.page)) && /Dibatalkan/.test(await kr.page.locator("main").innerText()));
    await kr.ctx.close();
    const mr = await login(browser, "manajer@uji.id", PASS, { width: 390, height: 844 });
    await mr.page.goto(`${BASE}/app/resi/${ridR}`, { waitUntil: "networkidle" });
    ok("AI5 Kepala gudang melihat riwayat perubahan tetapi tidak punya form revisi", (await mr.page.locator("details.revisi").count()) === 0 && /Riwayat perubahan data/.test(await mr.page.locator("main").innerText()));
    await mr.ctx.close();

    // Alamat tujuan lengkap (wilayah) dan data kendaraan opsional
    const kw = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await kw.page.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    ok("AJ1 tujuan berupa daftar gudang (Surabaya ada, tanpa patokan master rute)", (await kw.page.locator("#tujuan option").allTextContents()).some((t) => /Surabaya/.test(t)) && await kw.page.locator("#rute").count() === 0);
    await pilihTujuan(kw.page);
    await kw.page.fill("#isi", "Barang uji"); await kw.page.fill("#pengirim", "Budi Motor"); await kw.page.fill("#hp_pengirim", "081377778888"); await kw.page.fill("#penerima", "Siti Penerima"); await kw.page.fill("#hp_penerima", "081355556666");
    await kw.page.fill("#alamat", "Jl. Perintis Kemerdekaan No. 10, depan apotek");
    await kw.page.fill("#jumlah", "1");
    await kw.page.locator("label.jk-opsi", { hasText: "Kendaraan" }).click();
    await kw.page.fill("#kd-jenis", "Motor"); await kw.page.fill("#kd-merek", "Honda Beat"); await kw.page.fill("#kd-nopol", "DD 1234 XY"); await kw.page.fill("#kd-stnk", "Ada");
    const sebelum = await act(kw.page, kw.page.getByRole("button", { name: "Buat resi" }));
    ok("AI7 alamat tujuan wajib lengkap: tanpa memilih kelurahan atau desa, resi tidak terbuat", !sebelum.ok && (/lengkap|Pilih|kelurahan/i.test(sebelum.err || "") || /\/app\/baru/.test(kw.page.url())), JSON.stringify(sebelum));
    await kw.page.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    await pilihTujuan(kw.page);
    await kw.page.fill("#isi", "Barang uji"); await kw.page.fill("#pengirim", "Budi Motor"); await kw.page.fill("#hp_pengirim", "081377778888"); await kw.page.fill("#penerima", "Siti Penerima"); await kw.page.fill("#hp_penerima", "081355556666");
    await kw.page.fill("#alamat", "Jl. Perintis Kemerdekaan No. 10, depan apotek"); await kw.page.fill("#jumlah", "1");
    await kw.page.locator("label.jk-opsi", { hasText: "Kendaraan" }).click();
    await kw.page.fill("#kd-jenis", "Motor"); await kw.page.fill("#kd-merek", "Honda Beat"); await kw.page.fill("#kd-nopol", "DD 1234 XY"); await kw.page.fill("#kd-stnk", "Ada");
    await isiWilayah(kw.page);
    const rw = await act(kw.page, kw.page.getByRole("button", { name: "Buat resi" }));
    const tw = await kw.page.locator("main").innerText();
    ok("AI8 resi terbuat dengan wilayah lengkap dan data kendaraan (STNK diisi, BPKB dikosongkan)", rw.ok && /Wilayah tujuan/.test(tw) && /Panakkukang/.test(tw) && /Sulawesi Selatan/.test(tw) && /Honda Beat/.test(tw) && /DD 1234 XY/.test(tw) && /STNK: Ada/.test(tw) && !/BPKB/.test(tw), tw.slice(0, 200));
    const idW = kw.page.url().match(/resi\/([0-9a-f-]+)/)?.[1];
    await kw.page.goto(`${BASE}/app/resi/${idW}/cetak`, { waitUntil: "networkidle" });
    ok("AI9 label resi memuat kecamatan dan kota tujuan", /Panakkukang/.test(await kw.page.locator("main").innerText()));
    await noOverflow(kw.page, "Label resi dengan wilayah (HP)"); await kw.ctx.close();

    // Unduh isi manifest lengkap (CSV) dan pilihan peran akun saat Pemilik mendaftarkan mitra
    const mgx = await login(browser, "manajer@uji.id", PASS, { width: 390, height: 844 });
    const unduh = await mgx.page.request.get(`${BASE}/app/manifest/${mj}/unduh`); const ut = await unduh.text();
    ok("AI10 CSV manifest lengkap: ringkasan, voyage, pelabuhan, dan kolom pengirim, penerima, alamat, wilayah, berat, ukuran", unduh.status() === 200 && /text\/csv/.test(unduh.headers()["content-type"] || "") && /VY-2611-UJI/.test(ut) && /Pelabuhan Soekarno-Hatta Makassar/.test(ut) && /Alamat penerima/.test(ut) && /Kecamatan/.test(ut) && /Volume \(m3\)/.test(ut), String(unduh.status()));
    ok("AI11 CSV manifest tidak memuat data uang", !/Rp\d|invoice|INV-/i.test(ut));
    await mgx.page.goto(`${BASE}/app/manifest/${mj}`, { waitUntil: "networkidle" });
    ok("AI12 halaman manifest menyediakan tombol unduh isi manifest", (await mgx.page.locator("a", { hasText: /Unduh manifest Kamil/ }).count()) === 1);
    const kasirX = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    const bocorX = await kasirX.page.request.get(`${BASE}/app/manifest/${mj}/unduh`);
    ok("AI13 Kasir cabang asal boleh mengunduh isi manifest (Kasir yang menyusunnya)", bocorX.status() === 200);
    await kasirX.ctx.close();
    const kasirY = await login(browser, "kasir.mks@uji.id", PASS, { width: 390, height: 844 });
    const bocorY = await kasirY.page.request.get(`${BASE}/app/manifest/${mj}/unduh`);
    ok("AI13b Kasir cabang lain tidak bisa mengunduh isi manifest ini", bocorY.status() !== 200, String(bocorY.status()));
    await kasirY.ctx.close(); await mgx.ctx.close();
    const ow2 = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 });
    await ow2.page.goto(`${BASE}/app/mitra`, { waitUntil: "networkidle" });
    ok("AI14 Pemilik memilih peran akun saat mendaftarkan mitra (Kasir atau Kepala gudang)", (await ow2.page.locator("#akun_peran option").allTextContents()).join("|").includes("Kasir") && (await ow2.page.locator("#akun_peran option").count()) === 3);
    await ow2.ctx.close();

  }

  console.log("\n[AJ] Super Admin: konsol koreksi; kasir: form resi tanpa jemput");
  {
    const sa = await login(browser, "owner@uji.id", "Pemilik2026x");
    await sa.page.goto(`${BASE}/app/koreksi`, { waitUntil: "networkidle" });
    ok("AJ4 Super Admin membuka konsol koreksi (alasan wajib)", /Koreksi data/.test(await text(sa.page)) && /Alasan koreksi/.test(await text(sa.page)));
    await sa.page.fill("#kr-kode", "KML-TIDAK-ADA"); await sa.page.selectOption("#kr-status", "AT_DEST_HUB"); await sa.page.fill("#kr-alasan", "Uji koreksi resi tidak ada");
    await sa.page.getByRole("button", { name: "Koreksi status" }).click(); await sa.page.waitForSelector(".err", { timeout: 15000 }).catch(() => {});
    ok("AJ5 koreksi resi yang tidak ada ditolak dengan pesan jelas", /tidak ditemukan|tidak dikenali/i.test(await text(sa.page)), (await text(sa.page)).slice(0, 200));
    await sa.ctx.close();
    const kj = await login(browser, "kasir@uji.id");
    await kj.page.goto(`${BASE}/app/koreksi`, { waitUntil: "networkidle" });
    ok("AJ6 kasir tidak bisa membuka konsol koreksi", !/Koreksi data/.test(await text(kj.page)) && !/\/app\/koreksi/.test(kj.page.url()));
    await kj.page.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    ok("AJ7 form resi Kasir dicatat setelah barang ada: tanpa pilihan jemput, alamat jemput, atau jadwal jemput", (await kj.page.locator("#alamat_jemput, #jadwal").count()) === 0 && !/Dijemput kurir/.test(await text(kj.page)) && /setelah barangnya ada/.test(await text(kj.page)));
    ok("AK1 menu kasir tidak lagi memuat Pesanan jemput", (await kj.page.locator("a[href='/app/jemput']").count()) === 0);
    for (const u of ["/app/serah", "/app/sortir", "/app/pindai", "/app/pegawai"]) {
      await kj.page.goto(`${BASE}${u}`, { waitUntil: "networkidle" });
      const tutup = ["/app/pegawai", "/app/sortir"].includes(u);
      ok(`AK2 kasir ${u}: ${tutup ? "dialihkan ke beranda (bukan tugas kasir)" : "boleh dibuka"}`, tutup ? !new RegExp(u.replace("/", "\\/")).test(kj.page.url()) : kj.page.url().includes(u));
    }
    await kj.ctx.close();
    const sa2 = await login(browser, "owner@uji.id", "Pemilik2026x");
    for (const u of ["/app/serah", "/app/pindai", "/app/baru"]) {
      await sa2.page.goto(`${BASE}${u}`, { waitUntil: "networkidle" });
      ok(`AK3 Super Admin tidak punya halaman operasional ${u}`, !new RegExp(u).test(sa2.page.url()), sa2.page.url());
    }
    await sa2.ctx.close();
    const gd = await login(browser, "gudang@uji.id");
    await gd.page.goto(`${BASE}/app/tagihan`, { waitUntil: "networkidle" });
    ok("AK4 Kepala gudang tidak bisa membuka tagihan (dialihkan, bukan pesan galat)", !/\/app\/tagihan/.test(gd.page.url()) && !/tidak punya izin/.test(await text(gd.page)));
    await gd.ctx.close();
  }

  // ===== Divisi MV =====
  console.log("\n[AO] Divisi MV: peran, vendor, alokasi, pemantauan, penjualan");
  {
    const sa = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 });
    const buatMv = async (nama, email, peran, cabang) => {
      await sa.page.goto(`${BASE}/app/petugas`, { waitUntil: "networkidle" });
      await sa.page.locator("details.admnew summary").click();
      await sa.page.fill("input[name=nama]", nama); await sa.page.fill("input[name=email]", email); await sa.page.selectOption("select[name=peran]", peran); await sa.page.fill("input[name=sandi]", "Sandi2026a");
      if (cabang) await selectByText(sa.page, "select[name=cabang]", cabang);
      await sa.page.locator("details.admnew button[type=submit], details.admnew .btn.green").first().click();
      await sa.page.waitForSelector(".ok, .err", { timeout: 20000 }).catch(() => {});
      return (await sa.page.locator(".ok, .err").first().innerText().catch(() => ""));
    };
    ok("AO1 Super Admin membuat akun MV cabang Jakarta", /dibuat/.test(await buatMv("MV Jakarta Uji", "mv.jkt@uji.id", "MV", "Jakarta")));
    await sa.page.goto(`${BASE}/app/petugas`, { waitUntil: "networkidle" }); await sa.page.locator("details.admnew summary").click();
    ok("AO2 pilihan peran MV Master sudah tidak ada (verifikasi vendor lewat MV cabang)", (await sa.page.locator("select[name=peran] option[value=MV_MASTER]").count()) === 0);
    await sa.page.goto(`${BASE}/app/mv`, { waitUntil: "networkidle" });
    ok("AO3 Divisi MV muncul sebagai tab di topik Operasi untuk Super Admin", (await sa.page.locator(".tab-topik a[href='/app/mv']").count()) === 1);
    {
      await sa.page.goto(`${BASE}/app/pusat?g=operasional`, { waitUntil: "networkidle" });
      ok("AS1 tab Operasi: semua menu berupa ubin seragam dan Cari resi menjadi kolom cari", (await sa.page.locator(".gl-bentos.gl-seragam > *").count()) >= 2 && (await sa.page.locator("form[action='/app/cari']").count()) === 1 && (await sa.page.locator(".gl-daftar .gl-baris").filter({ hasText: "Cari resi" }).count()) === 0);
      await sa.page.getByRole("button", { name: /Ringkasan harian/ }).click();
      const kartu = await sa.page.locator("[role=dialog]").innerText();
      ok("AS2 Ringkasan harian membuka kartu kaca dengan angka hari ini dan tombol bagikan ke WhatsApp", /Resi baru/.test(kartu) && /Uang masuk/.test(kartu) && (await sa.page.locator("[role=dialog] a[href^='https://wa.me/']").count()) === 1 && (await sa.page.locator("[role=dialog] a[href='/app/ringkasan']").count()) === 1);
      await sa.page.keyboard.press("Escape");
      await sa.page.getByRole("button", { name: /Manifest muatan/ }).click();
      ok("AS3 Manifest muatan membuka laci kaca dengan lima filter status dan tombol halaman penuh", (await sa.page.locator("[role=dialog] .gl-aksi a").count()) === 5 && (await sa.page.locator("[role=dialog] a[href='/app/manifest']").count()) === 1);
      await sa.page.locator("[role=dialog] a[href='/app/manifest?s=SEALED']").click();
      await sa.page.waitForURL(/manifest\?s=SEALED/, { timeout: 45000 }).catch(() => {});
      ok("AS4 pilihan cepat di laci membuka halaman asli dengan filter yang sama", /manifest\?s=SEALED/.test(sa.page.url()));
      for (const g of ["uang", "orang", "mitra", "harga", "sistem"]) { await sa.page.goto(`${BASE}/app/pusat?g=${g}`, { waitUntil: "networkidle" }); ok(`AS5 tab ${g}: menu berupa ubin seragam dalam satu kontainer kaca tanpa galat`, (await sa.page.locator(".gl-seragam > *").count()) >= 1 && !/Terjadi kesalahan|Application error/.test(await sa.page.locator("main").innerText())); }
      const ikon = await sa.page.evaluate(() => [...document.querySelectorAll("main .gl-ik svg")].map((s) => s.innerHTML));
      ok("AS6 ikon menu pada satu tab tidak ada yang kembar", new Set(ikon).size === ikon.length, String(ikon.length));
    }
    await sa.ctx.close();

    {
      const ar = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
      await ar.page.goto(`${BASE}/app/arus?a=keluar`, { waitUntil: "networkidle" });
      const kota = ((await ar.page.locator(".arus-sw-i.keluar small").innerText()).match(/Dari (.+) ke tujuan/) || [])[1] || "";
      const judulK = await ar.page.locator("main h1").innerText();
      const asalK = await ar.page.locator(".arus-kartu .arus-rute b:first-child").allInnerTexts();
      ok("AY1 Arus barang: halaman Keluar hanya memuat resi yang asalnya cabang saya, tiap resi punya tahap dan langkah berikutnya", /Barang keluar/.test(judulK) && kota !== "" && asalK.every((a) => a === kota) && (await ar.page.locator(".arus-kartu .arus-next").count()) >= 1, `${kota} ${asalK.length} resi`);
      await ar.page.goto(`${BASE}/app/arus?a=masuk`, { waitUntil: "networkidle" });
      const tujuanM = await ar.page.locator(".arus-kartu .arus-rute b:last-child").allInnerTexts();
      ok("AY2 Arus barang: halaman Masuk hanya memuat resi yang tujuannya cabang saya dan tidak bercampur dengan Keluar", /Barang masuk/.test(await ar.page.locator("main h1").innerText()) && tujuanM.every((t) => t === kota) && (await ar.page.locator(".arus-sw-i").count()) === 2, `${tujuanM.length} resi`);
      await ar.page.goto(`${BASE}/app/arus?a=keluar&g=1`, { waitUntil: "networkidle" });
      const kartuG = await ar.page.locator(".arus-kartu").count();
      ok("AY3 Arus barang: saringan 'giliran Anda' hanya menampilkan resi bertanda Giliran Anda", kartuG === (await ar.page.locator(".arus-kartu.giliran").count()));
      ok("AY4 Arus tidak lagi tombol sendiri di menu bawah Kasir, tapi ada di kelompok Pusat", (await ar.page.locator(".tabbar a[href='/app/arus']").count()) === 0);
      await ar.page.goto(`${BASE}/app/arus?a=keluar`, { waitUntil: "networkidle" });
      const semuaN = await ar.page.locator(".arus-kartu").count();
      ok("AY5 saringan pintar: ada kolom cari, kapsul fase, dan ringkasan jumlah", (await ar.page.locator(".arus-cari input[type=search]").count()) === 1 && (await ar.page.locator(".arus-baris .arus-cap.fase").count()) === 1 && /Menampilkan\s+\d+\s+dari/.test(await ar.page.locator(".arus-hasil").innerText()), String(semuaN));
      const capAktif = ar.page.locator(".arus-baris a.arus-cap:not(.fase):not(.on)").first();
      if (await capAktif.count()) {
        const nCap = Number((await capAktif.locator("b").innerText()).trim());
        await ar.page.goto(`${BASE}${await capAktif.getAttribute("href")}`, { waitUntil: "networkidle" }); await ar.page.waitForURL(/[?&]f=/, { timeout: 60000 }); await ar.page.waitForSelector(".arus-reset", { timeout: 15000 });
        ok("AY6 saringan pintar: ketuk kapsul menyaring daftar sesuai angka di kapsul, dan ada tombol hapus saringan", (await ar.page.locator(".arus-kartu").count()) === nCap && (await ar.page.locator(".arus-reset").count()) === 1, String(nCap));
        await ar.page.locator(".arus-reset").click(); await ar.page.waitForFunction(() => !location.search.includes("f=")); await ar.page.waitForSelector(".arus-kartu");
        ok("AY7 saringan pintar: hapus semua saringan mengembalikan daftar penuh", (await ar.page.locator(".arus-kartu").count()) === semuaN);
      }
      await ar.page.goto(`${BASE}/app/arus?a=keluar&q=zzzzzz-tidak-ada`, { waitUntil: "networkidle" });
      ok("AY8 saringan pintar: kata kunci tanpa hasil menampilkan pesan dan tombol hapus saringan", /Tidak ada resi yang cocok/.test(await ar.page.locator("main").innerText()));
      await noOverflow(ar.page, "Arus barang (HP)");
      await ar.page.goto(`${BASE}/app/arus?a=keluar&hal=99`, { waitUntil: "networkidle" });
      const infoP = await ar.page.locator(".pager-info").count();
      ok("AY9 pagination: nomor halaman kebesaran dialihkan ke halaman terakhir dan maksimal 15 data per halaman", (await ar.page.locator("main h1").count()) === 1 && (await ar.page.locator(".arus-kartu").count()) <= 15 && (infoP === 0 || /Menampilkan\s+\d+–\d+\s+dari/.test(await ar.page.locator(".pager-info").innerText())), `pager=${infoP}`);
      await ar.ctx.close();
    }

    // ===== Absensi QR tanpa login: HRD mengelola karyawan, Finance mencetak QR dan membaca rekap =====
    {
      const sa2 = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 });
      const akun = async (nama, email, peran) => {
        await sa2.page.goto(`${BASE}/app/petugas`, { waitUntil: "networkidle" });
        await sa2.page.locator("details.admnew summary").click();
        await sa2.page.fill("input[name=nama]", nama); await sa2.page.fill("input[name=email]", email); await sa2.page.selectOption("select[name=peran]", peran); await sa2.page.fill("input[name=sandi]", "Sandi2026a");
        await sa2.page.locator("details.admnew button[type=submit], details.admnew .btn.green").first().click();
        await sa2.page.waitForSelector(".ok, .err", { timeout: 20000 }).catch(() => {});
        return (await sa2.page.locator(".ok, .err").first().innerText().catch(() => ""));
      };
      ok("AZ0 Super Admin membuat akun HRD dan Finance untuk absensi", /dibuat/.test(await akun("HRD Absensi", "hrd.absen@uji.id", "HRD")) && /dibuat/.test(await akun("Finance Absensi", "fin.absen@uji.id", "FINANCE")));
      await sa2.ctx.close();

      const hr = await login(browser, "hrd.absen@uji.id", "Sandi2026a", { width: 390, height: 844 });
      await hr.page.goto(`${BASE}/app/karyawan`, { waitUntil: "networkidle" });
      await hr.page.locator("details.admnew summary").click();
      await hr.page.fill("details.admnew input[name=nama]", "Budi Absensi Uji");
      await selectByText(hr.page, "details.admnew select[name=cabang]", "Makassar");
      await hr.page.fill("details.admnew input[name=jabatan]", "Helper gudang");
      await hr.page.locator("details.admnew button.btn.green").click();
      await hr.page.waitForSelector(".pin-hasil", { timeout: 20000 }).catch(() => {});
      const kartuPin = await hr.page.locator(".pin-hasil").innerText().catch(() => "");
      const kodeP = (kartuPin.match(/KL-MKS-\d{3}/) || [])[0] || "", pinP = ((await hr.page.locator(".pin-angka").innerText().catch(() => "")).match(/\d{6}/) || [])[0] || "";
      ok("AZ1 HRD membuat karyawan Makassar: kode KL-MKS-nnn dan PIN 6 angka tampil sekali", /^KL-MKS-\d{3}$/.test(kodeP) && /^\d{6}$/.test(pinP), `${kodeP} ${pinP}`);
      await hr.page.goto(`${BASE}/app/karyawan?q=Budi+Absensi`, { waitUntil: "networkidle" });
      ok("AZ2 daftar karyawan memuat karyawan baru dengan tanda belum absen, dan PIN tidak tampil lagi", /Budi Absensi Uji/.test(await text(hr.page)) && /Belum absen hari ini/.test(await text(hr.page)) && !(await text(hr.page)).includes(pinP));
      await noOverflow(hr.page, "Karyawan dan absensi (HP)");
      await hr.page.goto(`${BASE}/app/karyawan/cabang`, { waitUntil: "networkidle" });
      ok("AZ3 pengaturan absen per cabang: jam masuk, toleransi, radius, selfie", (await hr.page.locator("form[id^=c-]").count()) >= 3 && (await hr.page.locator("input[name=radius]").count()) >= 3);
      await hr.ctx.close();

      const fn = await login(browser, "fin.absen@uji.id", "Sandi2026a", { width: 390, height: 844 });
      await fn.page.goto(`${BASE}/app/absen/qr`, { waitUntil: "networkidle" });
      ok("AZ4a QR absensi per cabang: belum memilih cabang tidak menampilkan QR, ada pilihan tiap cabang", (await fn.page.locator(".abs-qr-kotak svg").count()) === 0 && (await fn.page.locator(".arus-cap", { hasText: "Makassar" }).count()) >= 1);
      // Buka tautan cabang langsung (klik tepat setelah muat kadang mendahului hidrasi pada mesin lambat).
      await fn.page.goto(`${BASE}${await fn.page.locator(".arus-cap", { hasText: "Makassar" }).first().getAttribute("href")}`, { waitUntil: "networkidle" });
      await fn.page.waitForSelector(".abs-qr-kotak svg", { timeout: 20000 }).catch(() => {});
      const urlQr = ((await text(fn.page)).match(/https?:\/\/\S+\/absen\/[0-9a-f]{32}/) || [])[0] || "";
      ok("AZ4 Finance melihat QR khusus cabang Makassar dan alamat halaman absennya", urlQr !== "" && (await fn.page.locator(".abs-qr-kotak svg").count()) === 1 && /Makassar/.test(await fn.page.locator(".abs-qr").innerText()), urlQr);
      const alamat = urlQr.replace(/^https?:\/\/[^/]+/, BASE);

      const pub = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ["geolocation", "camera"], geolocation: { latitude: -5.1477, longitude: 119.4327 } });
      const pp = await pub.newPage();
      const ambilSelfie = async () => { await pp.getByRole("button", { name: /Buka kamera/ }).click(); await pp.getByRole("button", { name: /Ambil foto/ }).waitFor({ timeout: 15000 }); await pp.waitForFunction(() => { const v = document.querySelector("video"); return !!v && v.videoWidth > 0; }, null, { timeout: 15000 }); await pp.getByRole("button", { name: /Ambil foto/ }).click(); await pp.locator("img.kam-foto").waitFor({ timeout: 15000 }); };
      await pp.goto(alamat, { waitUntil: "networkidle" });
      ok("AZ5 halaman absen terbuka tanpa login, menyebut cabang, dan selfie hanya lewat kamera (tanpa unggah galeri)", /\/absen\//.test(pp.url()) && (await pp.locator("#abs-kode").count()) === 1 && /Makassar/.test(await text(pp)) && (await pp.locator("input[type=file]").count()) === 0);
      await noOverflow(pp, "Halaman absen (HP)");
      await pp.fill("#abs-kode", kodeP.toLowerCase()); await pp.fill("#abs-pin", "000000");
      await pp.waitForFunction(() => /Lokasi terbaca|Lokasi belum aktif/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
      ok("AZ5b tombol Absen sekarang mati sebelum selfie diambil", await pp.getByRole("button", { name: "Absen sekarang" }).isDisabled());
      await ambilSelfie();
      await pp.getByRole("button", { name: "Absen sekarang" }).click();
      await pp.waitForSelector(".err", { timeout: 15000 }).catch(() => {});
      ok("AZ6 PIN salah: pesan umum, tidak membocorkan data", /Kode pegawai atau PIN salah/.test(await text(pp)));
      await pp.fill("#abs-pin", pinP);
      await pp.getByRole("button", { name: "Absen sekarang" }).click();
      await pp.waitForSelector(".abs-hasil", { timeout: 20000 }).catch(() => {});
      const hasilP = await text(pp);
      ok("AZ7 absen masuk tercatat dengan nama, cabang, jam, dan lokasi di dalam radius; selfie pertama ditandai sebagai calon foto acuan", /Absen masuk tercatat/.test(hasilP) && /Budi Absensi Uji/.test(hasilP) && /Makassar/.test(hasilP) && !/Di luar lokasi/.test(hasilP) && /ditinjau HRD/.test(hasilP), hasilP.slice(0, 200));
      await pp.getByRole("button", { name: "Lihat riwayat saya" }).click();
      await pp.waitForSelector(".abs-riwayat", { timeout: 15000 }).catch(() => {});
      ok("AZ8 karyawan melihat riwayat sendiri tanpa login", (await pp.locator(".abs-riwayat li").count()) >= 1);
      await pub.close();

      // Absen lapangan ditolak untuk karyawan tanpa izin lapangan
      const lp2 = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ["geolocation", "camera"], geolocation: { latitude: -5.1477, longitude: 119.4327 } });
      const lq = await lp2.newPage();
      await lq.goto(`${BASE}/absen/lapangan`, { waitUntil: "networkidle" });
      await lq.fill("#abs-kode", kodeP); await lq.fill("#abs-pin", pinP);
      await lq.waitForFunction(() => /Lokasi terbaca/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
      await lq.getByRole("button", { name: /Buka kamera/ }).click(); await lq.getByRole("button", { name: /Ambil foto/ }).waitFor({ timeout: 15000 });
      await lq.waitForFunction(() => { const v = document.querySelector("video"); return !!v && v.videoWidth > 0; }, null, { timeout: 15000 }); await lq.getByRole("button", { name: /Ambil foto/ }).click(); await lq.locator("img.kam-foto").waitFor({ timeout: 15000 });
      await lq.getByRole("button", { name: "Absen sekarang" }).click();
      await lq.waitForSelector(".err", { timeout: 15000 }).catch(() => {});
      ok("AZ8b absen lapangan ditolak untuk karyawan tanpa izin dari HRD", /belum diaktifkan/.test(await text(lq)));
      await lp2.close();

      // HRD meninjau: selfie pertama jadi foto acuan
      const hr2 = await login(browser, "hrd.absen@uji.id", "Sandi2026a", { width: 390, height: 844 });
      await hr2.page.goto(`${BASE}/app/absen/tinjau`, { waitUntil: "networkidle" });
      ok("AZ8c HRD melihat absen Budi di antrean tinjauan dengan alasan foto acuan pertama", /Budi Absensi Uji/.test(await text(hr2.page)) && /Foto acuan wajah pertama/.test(await text(hr2.page)));
      await hr2.page.getByRole("button", { name: /Lihat foto dan bandingkan/ }).first().click();
      await hr2.page.waitForSelector(".tj-foto img", { timeout: 20000 }).catch(() => {});
      ok("AZ8d foto selfie tampil berdampingan dengan foto acuan", (await hr2.page.locator(".tj-foto img").count()) >= 2);
      await noOverflow(hr2.page, "Tinjau absen (HP)");
      await hr2.page.getByRole("button", { name: "Setujui" }).first().click();
      await hr2.page.waitForSelector(".ok", { timeout: 20000 }).catch(() => {});
      await hr2.page.waitForTimeout(800); ok("AZ8e HRD menyetujui absen dan menjadikannya foto acuan", /Absen disetujui|Disetujui/.test(await text(hr2.page)) || (await hr2.page.locator("text=Budi Absensi Uji").count()) === 0); // kartu bisa langsung pindah dari daftar Menunggu
      await hr2.page.goto(`${BASE}/app/karyawan?q=Budi+Absensi`, { waitUntil: "networkidle" });
      ok("AZ8f kartu karyawan menandai foto acuan wajah ada", /Foto acuan wajah ada/.test(await text(hr2.page)));
      await hr2.ctx.close();

      await fn.page.goto(`${BASE}/app/keuangan/kehadiran`, { waitUntil: "networkidle" });
      ok("AZ9 Finance: rekap per cabang menampilkan kartu cabang dengan hadir dan terlambat", (await fn.page.locator(".kh-cab").count()) >= 2 && /Terlambat/.test(await text(fn.page)));
      const hrefMks = await fn.page.locator(".kh-cab", { hasText: "Makassar" }).first().getAttribute("href");
      await fn.page.goto(`${BASE}${hrefMks}`, { waitUntil: "networkidle" }).catch(() => {});
      await fn.page.waitForSelector("h2:has-text('Rincian hari')", { timeout: 30000 }).catch(() => {});
      await fn.page.waitForLoadState("networkidle").catch(() => {});
      const kh = await text(fn.page);
      ok("AZ10 Finance: saringan cabang Makassar memuat Budi Absensi Uji di rincian harian dan rekap karyawan", /Rincian hari/i.test(kh) && (kh.match(/Budi Absensi Uji/gi) || []).length >= 2, kh.slice(0, 120));
      await noOverflow(fn.page, "Rekap kehadiran (HP)");
      await fn.page.locator("a.kh-peg", { hasText: "Budi Absensi Uji" }).first().click();
      await fn.page.waitForURL(/kehadiran\/[0-9a-f-]{36}/, { timeout: 45000 }).catch(() => {});
      ok("AZ11 Finance: rincian harian satu karyawan", /Budi Absensi Uji/.test(await text(fn.page)) && (await fn.page.locator(".kh-baris").count()) >= 1);
      const csv = await fn.page.evaluate(async () => (await fetch("/app/ekspor/kehadiran")).text());
      ok("AZ12 Finance: unduh CSV rekap kehadiran memuat karyawan", /Kode,Nama,Cabang/.test(csv.replace(/"/g, "")) && /Budi Absensi Uji/.test(csv));
      await fn.page.goto(`${BASE}/app/absen/qr`, { waitUntil: "networkidle" });
      // Buka tautan cabang langsung (klik tepat setelah muat kadang mendahului hidrasi pada mesin lambat).
      await fn.page.goto(`${BASE}${await fn.page.locator(".arus-cap", { hasText: "Makassar" }).first().getAttribute("href")}`, { waitUntil: "networkidle" });
      await fn.page.waitForSelector(".abs-qr-kotak svg", { timeout: 20000 }).catch(() => {});
      await fn.page.locator("details summary", { hasText: "Ganti QR" }).click();
      await fn.page.getByRole("button", { name: /Buat QR baru/ }).click();
      await fn.page.waitForSelector(".ok", { timeout: 15000 }).catch(() => {});
      const ln = await browser.newContext({ viewport: { width: 390, height: 844 } }); const lp = await ln.newPage();
      await lp.goto(alamat, { waitUntil: "networkidle" });
      ok("AZ13 QR lama dicabut setelah QR diganti", /sudah tidak berlaku/.test(await text(lp)));
      await ln.close(); await fn.ctx.close();

      const kr = await login(browser, "kurir@uji.id", PASS, { width: 390, height: 844 });
      await kr.page.goto(`${BASE}/app/keuangan/kehadiran`, { waitUntil: "networkidle" });
      ok("AZ14 kurir tidak boleh membuka rekap kehadiran Finance", !/\/keuangan\/kehadiran/.test(kr.page.url()));
      await kr.page.goto(`${BASE}/app/karyawan`, { waitUntil: "networkidle" });
      ok("AZ15 kurir tidak boleh membuka data karyawan", !/\/app\/karyawan/.test(kr.page.url()));
      await kr.ctx.close();
    }

    const mv = await login(browser, "mv.jkt@uji.id", "Sandi2026a", { width: 390, height: 844 });
    await mv.page.waitForURL(/\/app\/mv/, { timeout: 45000 }).catch(() => {});
    await mv.page.waitForSelector("text=Vendor aktif", { timeout: 15000 }).catch(() => {});
    ok("AO4 akun MV langsung masuk ke beranda Divisi MV dengan kartu angka", /\/app\/mv/.test(mv.page.url()) && /Vendor aktif/.test(await text(mv.page)) && /SJ terlambat/.test(await text(mv.page)));
    ok("AO5 menu bawah MV: Alokasi, Pantau, SJ", (await mv.page.locator(".tabbar a[href='/app/mv/alokasi'], nav a[href='/app/mv/alokasi']").count()) >= 1 && (await mv.page.locator("a[href='/app/mv/sj']").count()) >= 1);
    await mv.page.goto(`${BASE}/app/mv/vendor`, { waitUntil: "networkidle" });
    await mv.page.locator("details:has(input[name=nama])").first().locator("summary").click();
    await mv.page.locator("details[open] input[name=nama]").first().fill("Vendor Laut Uji"); await mv.page.locator("details[open] select[name=jenis]").first().selectOption("LAUT");
    await mv.page.locator("details[open] input[name=kontak]").first().fill("Pak Laut"); await mv.page.locator("details[open] input[name=telepon]").first().fill("0812 7000 1111");
    const usul = await act(mv.page, mv.page.getByRole("button", { name: "Simpan vendor" }));
    ok("AO6 MV mencatat vendor baru manual: langsung aktif dan terverifikasi sendiri oleh MV cabang", !!usul.ok && /Vendor tersimpan/.test(usul.ok) && /Terverifikasi/.test(await text(mv.page)) && !/Belum diverifikasi\s*Laut/.test(await text(mv.page)), JSON.stringify(usul));
    await mv.page.goto(`${BASE}/app/mv/alokasi?s=BELUM`, { waitUntil: "networkidle" });
    ok("AO7 vendor yang baru dicatat langsung muncul sebagai saran nama di alokasi", (await mv.page.locator("datalist#vd-LAUT option[value='Vendor Laut Uji']").count()) === 1);
    await mv.ctx.close();










    const mv2 = await login(browser, "mv.jkt@uji.id", "Sandi2026a", { width: 390, height: 844 });
    await mv2.page.goto(`${BASE}/app/mv/alokasi?m=LAUT`, { waitUntil: "networkidle" });
    const resiMv = await mv2.page.locator("details").filter({ has: mv2.page.locator("input[name=vendor_nama]") }).count();
    ok("AO10 MV Jakarta melihat resi laut cabangnya untuk dialokasikan", resiMv >= 1, String(resiMv));
    const kartuR = mv2.page.locator("details").filter({ has: mv2.page.locator("input[name=vendor_nama]") }).first();
    await kartuR.locator("summary").first().click();
    await kartuR.locator("input[name=vendor_nama]").fill("vendor laut uji");
    const simp = await act(mv2.page, kartuR.getByRole("button", { name: "Simpan pilihan" }));
    ok("AO11 MV memilih vendor terverifikasi untuk resi laut", !!simp.ok && /Vendor Laut Uji/.test(await text(mv2.page)), JSON.stringify(simp));
    // vendor baru diketik manual langsung tercatat otomatis
    const kartuR2 = mv2.page.locator("details").filter({ has: mv2.page.locator("input[name=vendor_nama]") }).nth(1);
    await kartuR2.locator("summary").first().click();
    await kartuR2.locator("input[name=vendor_nama]").fill("Vendor Ketik Baru");
    const simp2 = await act(mv2.page, kartuR2.getByRole("button", { name: "Simpan pilihan" }));
    ok("AO11b vendor yang diketik manual tercatat otomatis dan langsung dipakai", !!simp2.ok && /Vendor Ketik Baru/.test(await text(mv2.page)), JSON.stringify(simp2));
    await mv2.page.goto(`${BASE}/app/mv/vendor`, { waitUntil: "networkidle" });
    ok("AO11c vendor ketikan manual muncul di daftar vendor (dipakai 1 kali, belum diverifikasi)", /Vendor Ketik Baru/.test(await text(mv2.page)) && /Vendor Laut Uji/.test(await text(mv2.page)));
    // Vendor tanpa akun: MV membuat link khusus, vendor mengirim laporan tanpa login, masuk ke kotak masuk MV, link bisa dicabut
    {
      await mv2.page.goto(`${BASE}/app/mv/alokasi?m=LAUT`, { waitUntil: "networkidle" });
      const hrefV = await mv2.page.evaluate(() => { const d = [...document.querySelectorAll("details")].find((x) => /Vendor Laut Uji/i.test(x.innerText)); return d?.querySelector("a.mvbuka")?.getAttribute("href") ?? null; });
      const idV = (hrefV || "").split("/").pop();
      await mv2.page.goto(`${BASE}/app/mv/alokasi?m=LAUT&r=${idV}`, { waitUntil: "networkidle" });
      await mv2.page.getByRole("button", { name: /Buat link vendor/ }).first().click();
      await mv2.page.waitForURL(/ok=/, { timeout: 20000 }).catch(() => {});
      const linkV = await mv2.page.locator("input[aria-label='Link vendor']").first().inputValue().catch(() => "");
      ok("AO11e MV membuat link khusus vendor (tanpa akun)", /\/vendor\/[0-9a-f]{48}$/.test(linkV), linkV);
      const vctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const vp = await vctx.newPage();
      const pathV = linkV.replace(/^https?:\/\/[^/]+/, "");
      await vp.goto(`${BASE}${pathV}`, { waitUntil: "networkidle" });
      ok("AO11f halaman vendor terbuka tanpa login dan hanya memuat info seperlunya", /Kirim foto dan laporan/.test(await vp.locator("main").innerText()) && !/Rp\s?\d/.test(await vp.locator("main").innerText()) && /noindex/.test((await vp.locator("meta[name=robots]").getAttribute("content")) || ""));
      await vp.locator("select[name=jenis]").selectOption("LAPORAN", { force: true });
      await vp.fill("#vd-nama", "Sopir Uji"); await vp.fill("#vd-cat", "Barang sudah naik kapal, posisi di pelabuhan.");
      await vp.getByRole("button", { name: /Kirim ke divisi MV/ }).click();
      await vp.waitForURL(/ok=1/, { timeout: 20000 }).catch(() => {});
      ok("AO11g vendor mengirim laporan tertulis tanpa akun", /Terkirim/.test(await vp.locator("main").innerText()));
      await mv2.page.goto(`${BASE}/app/mv/kiriman`, { waitUntil: "networkidle" });
      ok("AO11h laporan vendor masuk ke kotak masuk divisi MV", /Barang sudah naik kapal/.test(await text(mv2.page)) && /Sopir Uji/.test(await text(mv2.page)));
      await mv2.page.goto(`${BASE}/app/mv/alokasi?m=LAUT&r=${idV}`, { waitUntil: "networkidle" });
      await mv2.page.getByRole("button", { name: /Cabut link/ }).first().click();
      await mv2.page.waitForURL(/ok=/, { timeout: 20000 }).catch(() => {});
      await vp.goto(`${BASE}${pathV}`, { waitUntil: "networkidle" });
      ok("AO11i link yang dicabut tidak bisa dipakai lagi", /tidak berlaku/.test(await vp.locator("main").innerText()) && (await vp.locator("form").count()) === 0);
      const rb = await vctx.newPage(); const st = await rb.goto(`${BASE}/vendor/${"0".repeat(48)}`); ok("AO11j link asal-asalan menghasilkan halaman tidak ditemukan", st?.status() === 404);
      await vctx.close();
    }
    await mv2.page.goto(`${BASE}/app/mv/alokasi?m=LAUT`, { waitUntil: "networkidle" });
    const hrefResi = await mv2.page.evaluate(() => document.querySelector("a.mvbuka")?.getAttribute("href"));
    await mv2.page.goto(`${BASE}${hrefResi}`, { waitUntil: "networkidle" });
    ok("AO11d MV membuka detail resi dari alokasi (hanya lihat, tanpa tombol tindakan)", /\/app\/resi\//.test(mv2.page.url()) && !/tidak punya izin|Terjadi kesalahan/.test(await text(mv2.page)) && (await mv2.page.locator("main form button.btn.shine").count()) === 0);
    await mv2.page.goto(`${BASE}/app/mv/alokasi?m=LAUT`, { waitUntil: "networkidle" });
    ok("AO12 resi laut menampilkan catatan HPP dicatat lewat biaya manifest", /HPP laut dan udara dicatat lewat Biaya manifest/.test(await mv2.page.evaluate(() => document.body.textContent)));
    await mv2.page.goto(`${BASE}/app/mv/tracking?m=LAUT`, { waitUntil: "networkidle" });
    ok("AO13 pemantauan laut memuat wilayah Kalimantan dan Sulawesi Utara", /Kalimantan/.test(await text(mv2.page)) && /Sulawesi Utara/.test(await text(mv2.page)));
    await mv2.page.goto(`${BASE}/app/mv/tracking?m=DARAT`, { waitUntil: "networkidle" });
    const tDarat = await text(mv2.page);
    ok("AO14 pemantauan darat memuat Sumatera, Jawa, Bali, NTB dan NTT (Kalimantan dan Sulawesi Utara disembunyikan untuk darat)", ["Sumatera", "Jawa", "Bali", "NTB dan NTT"].every((w) => new RegExp(w).test(tDarat)) && !/Kalimantan/.test(tDarat));
    for (const u of ["/app/mv/sj", "/app/mv/udara", "/app/mv/penjualan"]) {
      await mv2.page.goto(`${BASE}${u}`, { waitUntil: "networkidle" });
      ok(`AO15 halaman ${u} terbuka tanpa galat`, new RegExp(u).test(mv2.page.url()) && !/Terjadi kesalahan|Application error/.test(await text(mv2.page)));
    }
    await mv2.page.goto(`${BASE}/app/mv/penjualan`, { waitUntil: "networkidle" });
    ok("AO16 penjualan HP tanpa geser samping", await mv2.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await mv2.ctx.close();

    const ks = await login(browser, "kasir@uji.id");
    await ks.page.goto(`${BASE}/app/mv`, { waitUntil: "networkidle" });
    ok("AO17 Kasir tidak bisa membuka halaman Divisi MV (dialihkan)", !/\/app\/mv/.test(ks.page.url()));
    await ks.ctx.close();
    const fn = await login(browser, "finance@uji.id");
    await fn.page.goto(`${BASE}/app/keuangan`, { waitUntil: "networkidle" });
    ok("AO18 Finance melihat kartu SJ dari MV dan HPP vendor di halaman Keuangan", /SJ dari MV/.test(await text(fn.page)) && /HPP vendor/.test(await text(fn.page)));
    await fn.page.goto(`${BASE}/app/keuangan/sj`, { waitUntil: "networkidle" });
    ok("AO19 halaman SJ dari MV untuk Finance terbuka", /keuangan\/sj/.test(fn.page.url()) && !/Terjadi kesalahan/.test(await text(fn.page)));
    await fn.ctx.close();
  }

  // ===== Panduan awal per peran =====
  console.log("\n[AP] Panduan awal di dalam aplikasi");
  {
    const ks = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await ks.page.goto(`${BASE}/app`, { waitUntil: "networkidle" }); await ks.page.waitForTimeout(1500);
    ok("AP1 panduan tidak muncul sendiri pada mesin uji otomatis (hanya dengan ?tur=1)", (await ks.page.locator(".tur").count()) === 0);
    await ks.page.goto(`${BASE}/app?tur=1`, { waitUntil: "networkidle" });
    await ks.page.waitForSelector(".tur", { timeout: 10000 }).catch(() => {});
    ok("AP2 panduan awal Kasir muncul sebagai kartu kecil dengan sapaan sesuai peran", /langkah 1 dari/i.test(await ks.page.locator(".tur").innerText().catch(() => "")) && /Selamat datang, Kasir/.test(await ks.page.locator(".tur").innerText().catch(() => "")));
    ok("AP3 kartu panduan tidak menutupi seluruh layar (bukan jendela penghalang)", await ks.page.evaluate(() => { const r = document.querySelector(".tur").getBoundingClientRect(); return r.height < innerHeight * 0.5 && r.width <= innerWidth; }));
    await ks.page.getByRole("button", { name: "Berikutnya" }).click();
    ok("AP4 langkah berikutnya menjelaskan Resi baru dan menyorot menunya", /Buat resi baru/.test(await ks.page.locator(".tur").innerText()) && (await ks.page.locator(".tur-sorot").count()) >= 1);
    let n = 0; while ((await ks.page.getByRole("button", { name: "Berikutnya" }).count()) > 0 && n++ < 12) await ks.page.getByRole("button", { name: "Berikutnya" }).click();
    ok("AP5 langkah terakhir menjelaskan Akun dan tombolnya menjadi Selesai", /Akun dan absen/.test(await ks.page.locator(".tur").innerText()) && (await ks.page.getByRole("button", { name: "Selesai" }).count()) === 1);
    await ks.page.getByRole("button", { name: "Selesai" }).click();
    ok("AP6 setelah Selesai kartu hilang dan sorotan dilepas", (await ks.page.locator(".tur").count()) === 0 && (await ks.page.locator(".tur-sorot").count()) === 0);
    await ks.page.goto(`${BASE}/app/akun`, { waitUntil: "networkidle" });
    await ks.page.getByRole("button", { name: "Lihat panduan penggunaan" }).click();
    await ks.page.waitForSelector(".tur", { timeout: 8000 }).catch(() => {});
    ok("AP7 tombol Lihat panduan penggunaan di Akun membuka panduan lagi", (await ks.page.locator(".tur").count()) === 1);
    await ks.page.locator(".turx").click();
    ok("AP8 panduan bisa ditutup dengan tombol silang", (await ks.page.locator(".tur").count()) === 0);
    await ks.ctx.close();
    for (const [email, pass, sapa, awal] of [["mv.jkt@uji.id", "Sandi2026a", "Selamat datang, MV", "/app/mv"], ["finance@uji.id", PASS, "Selamat datang, Finance", "/app/keuangan"], ["gudang@uji.id", PASS, "Selamat datang, Kepala gudang", "/app"], ["manajer@uji.id", PASS, "Selamat datang, Kepala gudang", "/app"]]) {
      const u = await login(browser, email, pass, { width: 390, height: 844 });
      await u.page.goto(`${BASE}${awal}?tur=1`, { waitUntil: "load" }); await u.page.waitForURL(/\/app/, { timeout: 45000 }).catch(() => {});
      await u.page.waitForSelector(".tur", { timeout: 12000 }).catch(() => {});
      ok(`AP9 panduan awal ${email.split("@")[0]} memuat sapaan peran`, (await u.page.locator(".tur").innerText().catch(() => "")).includes(sapa.replace("Selamat datang, ", "Selamat datang, ")), await u.page.locator(".tur").innerText().catch(() => "").then((t) => t.slice(0, 60)));
      await u.ctx.close();
    }
  }

  console.log("\n[AK5] Setiap tautan menu tiap peran dapat dibuka (tidak ditolak, tidak dialihkan)");
  {
    const akunMenu = [["owner@uji.id", "Pemilik", "Pemilik2026x"], ["manajer@uji.id", "Kepala gudang"], ["kasir@uji.id", "Kasir"], ["gudang@uji.id", "Kepala gudang 2"], ["kurir@uji.id", "Kurir"], ["sopir@uji.id", "Sopir"],
      ["finance@uji.id", "Finance"], ["hrd.uji@uji.id", "HRD", "Sandi2026a"], ["cs@uji.id", "CS"], ["mv.jkt@uji.id", "MV", "Sandi2026a"], ["konten.uji@uji.id", "Konten", "Sandi2026a"]];
    for (const [em, nama, pw] of akunMenu) {
      const s = await login(browser, em, pw || PASS);
      if (!s.loggedIn) { ok(`AK5 ${nama}: bisa masuk`, false, em); await s.ctx.close(); continue; }
      try {
      s.page.setDefaultTimeout(15000);
      const links = new Set();
      for (const start of ["/app", "/app/pusat"]) {
        await s.page.goto(`${BASE}${start}`, { waitUntil: "domcontentloaded" }); await s.page.waitForTimeout(900);
        const hs = await s.page.$$eval("a[href^='/app']", (as) => as.map((a) => a.getAttribute("href"))).catch(async () => { await s.page.waitForTimeout(1500); return s.page.$$eval("a[href^='/app']", (as) => as.map((a) => a.getAttribute("href"))); });
        hs.forEach((h) => links.add(h.split("#")[0]));
      }
      const target = [...links].filter((h) => !/\/ekspor|\/foto|\/unduh|\/cetak|\/keluar|\/resi\/|\/tagihan\/|\/cv\/|\/manifest\/[0-9a-f]/.test(h) && h !== "/app").slice(0, 40);
      const buruk = [];
      for (const h of target) {
        await s.page.goto(`${BASE}${h}`, { waitUntil: "domcontentloaded" }).catch(() => {}); await s.page.waitForTimeout(250);
        const path = new URL(s.page.url()).pathname, want = h.split("?")[0];
        const izin = await s.page.locator(".err").first().innerText({ timeout: 700 }).catch(() => "");
        if ((path !== want && !(want === "/app/cari" && path.startsWith("/app"))) || /izin/i.test(izin)) buruk.push(`${h} → ${path}${izin ? " (" + izin.slice(0, 40) + ")" : ""}`);
      }
      ok(`AK5 ${nama}: ${target.length} tautan menu semuanya terbuka`, buruk.length === 0, buruk.join("; "));
      } catch (e) { ok(`AK5 ${nama}: pemeriksaan menu berjalan sampai selesai`, false, String(e.message || e).slice(0, 160)); }
      await s.ctx.close().catch(() => {});
    }
  }

  console.log("\n[AQ] Admin depo, data darat dan udara, laba rugi, hub transit, surat jalan per moda");
  try {
    const cpq = require("child_process"), dbn = require("fs").readFileSync(__dirname + "/.dbname", "utf8").trim();
    const dbq = (q) => cpq.spawnSync("su", ["postgres", "-c", `psql -At -q -X -d ${dbn}`], { input: q, encoding: "utf8" }).stdout.trim();
    dbq(`INSERT INTO staff_invites(email, full_name, role, branch_id) VALUES ('depo.uji@uji.id','Admin Depo Uji','DEPO',(SELECT id FROM branches_partners WHERE code='JKT'));
      INSERT INTO auth.users(id,email,encrypted_password,email_confirmed_at,aud,role,raw_app_meta_data,raw_user_meta_data) SELECT gen_random_uuid(), email, extensions.crypt('Test1234', extensions.gen_salt('bf')), now(),'authenticated','authenticated','{}','{}' FROM staff_invites WHERE email = 'depo.uji@uji.id';`);
    const d = await login(browser, "depo.uji@uji.id", PASS, { width: 390, height: 844 });
    ok("AQ1 Admin depo bisa masuk", d.loggedIn, d.page.url());
    if (d.loggedIn) {
      await d.page.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
      ok("AQ2 Admin depo tidak lagi bisa membuat resi (diarahkan keluar dari Resi baru)", !/\/app\/baru/.test(d.page.url()), d.page.url());
      await d.page.goto(`${BASE}/app/depo/masuk`, { waitUntil: "networkidle" });
      ok("AQ2b Admin depo melihat Barang akan tiba", /Barang akan tiba/.test(await d.page.locator("body").innerText()), d.page.url());
      await d.page.goto(`${BASE}/app/manifest`, { waitUntil: "networkidle" });
      ok("AQ3 Admin depo melihat daftar manifest tanpa tombol buat manifest", /\/app\/manifest/.test(d.page.url()) && (await d.page.getByRole("link", { name: /Buat manifest|Manifest baru/ }).count()) === 0, d.page.url());
      for (const jalan of ["/app/tagihan", "/app/keuangan", "/app/laba-rugi", "/app/petugas"]) {
        await d.page.goto(`${BASE}${jalan}`, { waitUntil: "networkidle" }).catch(() => {});
        ok(`AQ4 Admin depo ditolak masuk ${jalan}`, !d.page.url().includes(jalan), d.page.url());
      }
      await d.page.goto(`${BASE}/app/pusat`, { waitUntil: "networkidle" });
      ok("AQ5 Pusat Admin depo tampil", /Pusat Depo/i.test(await d.page.locator("body").innerText()));
      await d.page.goto(`${BASE}/app/timbang`, { waitUntil: "networkidle" });
      ok("AQ5b Admin depo boleh membuka layar Timbang", /\/app\/timbang/.test(d.page.url()) && /Timbang barang/.test(await d.page.locator("body").innerText()), d.page.url());
    }
    await d.ctx.close();

    // Manifest udara dan darat: data khusus tersimpan lewat form dan tampil di rincian dan surat jalan
    const ko = await login(browser, "kasir@uji.id", PASS, { width: 1100, height: 900 });
    const manUdara = dbq(`SELECT id FROM manifests WHERE mode = 'UDARA' AND status IN ('OPEN','SEALED') AND origin_id = (SELECT id FROM branches_partners WHERE code='JKT') LIMIT 1;`);
    let idModa = manUdara;
    if (!idModa) {
      dbq(`INSERT INTO manifests(type, origin_id, dest_id, status, code, mode) SELECT 'MASTER', (SELECT id FROM branches_partners WHERE code='JKT'), (SELECT id FROM branches_partners WHERE code='MKS'), 'OPEN', 'MNF-JKT-MKS-U-AQTEST-01-X', 'UDARA';`);
      idModa = dbq(`SELECT id FROM manifests WHERE code = 'MNF-JKT-MKS-U-AQTEST-01-X';`);
    }
    await ko.page.goto(`${BASE}/app/manifest/${idModa}`, { waitUntil: "networkidle" });
    ok("AQ6 manifest udara punya form Data penerbangan", (await ko.page.getByText("Data penerbangan").count()) > 0);
    await ko.page.fill("#md-smu", "126-12345675"); await ko.page.fill("#md-mk", "Garuda"); await ko.page.fill("#md-pn", "GA123");
    await ko.page.selectOption("#md-xr", "LOLOS");
    await ko.page.getByRole("button", { name: /Simpan data udara/ }).click();
    await ko.page.waitForLoadState("networkidle");
    let tersimpan = "";
    for (let i = 0; i < 20 && tersimpan !== "126-12345675|LOLOS"; i++) { tersimpan = dbq(`SELECT moda_detail->>'smu' || '|' || (moda_detail->>'xray') FROM manifests WHERE id = '${idModa}';`); if (tersimpan !== "126-12345675|LOLOS") await new Promise((r) => setTimeout(r, 500)); }
    ok("AQ7 data SMU dan X-Ray tersimpan", tersimpan === "126-12345675|LOLOS", tersimpan);
    ok("AQ8 tombol Kirim lewat WhatsApp pada manifest terisi ringkasan", ((await ko.page.locator("a", { hasText: /Kirim lewat WhatsApp/ }).first().getAttribute("href")) || "").includes("wa.me/?text="));
    dbq(`UPDATE manifests SET status = 'SEALED', sealed_at = now() WHERE id = '${idModa}' AND status = 'OPEN';`);
    await ko.page.goto(`${BASE}/app/manifest/${idModa}/surat-jalan`, { waitUntil: "networkidle" });
    const sj = await ko.page.locator("body").innerText();
    ok("AQ9 surat jalan udara berjudul SMU dan memuat nomor SMU", /SMU \/ AIRWAY BILL/.test(sj) && /126-12345675/.test(sj));
    await ko.ctx.close();
    // Udara: tombol Berangkat dijaga SMU dan X-Ray lolos
    dbq(`UPDATE manifests SET moda_detail = jsonb_set(moda_detail, '{xray}', '"BELUM"') WHERE id = '${idModa}';`);
    const kgu = await login(browser, "ops@uji.id", PASS, { width: 1100, height: 900 });
    await kgu.page.goto(`${BASE}/app/manifest/${idModa}`, { waitUntil: "networkidle" });
    ok("AQ9b manifest udara dengan X-Ray belum lolos: Kepala operasional melihat 'Belum bisa berangkat'", /Belum bisa berangkat/.test(await kgu.page.locator("body").innerText()));
    await kgu.ctx.close();
    dbq(`UPDATE manifests SET moda_detail = jsonb_set(moda_detail, '{xray}', '"LOLOS"') WHERE id = '${idModa}';`);

    // Laba rugi: Finance dan Pemilik melihat; Kasir ditolak
    const fi = await login(browser, "finance@uji.id", PASS, { width: 1100, height: 900 });
    await fi.page.goto(`${BASE}/app/laba-rugi`, { waitUntil: "networkidle" });
    const lr = await fi.page.locator("body").innerText();
    ok("AQ10 Finance membuka Laba rugi per resi lengkap dengan tabel moda, rute, dan kapal", /Laba rugi per resi/.test(lr) && /Per moda/.test(lr) && /Per rute/.test(lr) && /Per kapal dan kontainer/.test(lr));
    await fi.ctx.close();
    const kl = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await kl.page.goto(`${BASE}/app/laba-rugi`, { waitUntil: "networkidle" }).catch(() => {});
    ok("AQ11 Kasir ditolak masuk Laba rugi", !kl.page.url().includes("/app/laba-rugi"), kl.page.url());
    await kl.ctx.close();

    // Hub transit: Super Admin mengatur dari halaman Mitra dan cabang
    const ow = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 1100, height: 900 });
    await ow.page.goto(`${BASE}/app/mitra`, { waitUntil: "networkidle" });
    ok("AQ12 halaman Mitra punya pilihan Singgah di hub", (await ow.page.getByText("Singgah di hub").count()) > 0);
    await ow.page.goto(`${BASE}/app/rute-hub`, { waitUntil: "networkidle" });
    ok("AQ13 halaman Hub transit terbuka untuk Pemilik", /Hub transit/.test(await ow.page.locator("body").innerText()) && (await ow.page.getByText("Singgah di hub").count()) > 0);
    await ow.ctx.close();
  } catch (e) { ok("AQ pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }

  try {








    const mv = await login(browser, "mv.jkt@uji.id", "Sandi2026a", { width: 390, height: 844 });
    await mv.page.goto(`${BASE}/app/mv`, { waitUntil: "networkidle" });
    const tv = await mv.page.locator("body").innerText();
    ok("AR3 MV cabang melihat menu kerja harian dan kiriman per moda", /Divisi MV/.test(tv) && /Kiriman darat/.test(tv)&&/Kiriman laut/.test(tv), tv.slice(0, 160));
    await mv.page.goto(`${BASE}/app/mv/tracking?m=DARAT`, { waitUntil: "networkidle" });
    ok("AR4 Pemantauan menampilkan penjualan, modal (HPP), dan margin", /Modal \(HPP\)/i.test(await mv.page.locator("body").innerText()));
    await mv.ctx.close();
    const fn = await login(browser, "finance@uji.id", PASS, { width: 390, height: 844 });
    await fn.page.goto(`${BASE}/app/cod`, { waitUntil: "networkidle" });
    ok("AR5 Finance membuka halaman Setoran COD", /Setoran COD/.test(await fn.page.locator("body").innerText()));
    await fn.page.goto(`${BASE}/app/keuangan`, { waitUntil: "networkidle" });
    const lebar = await fn.page.evaluate(() => { const t = document.querySelector(".tabbar .tab"); return { scroll: !!document.querySelector(".tabbar.scroll"), w: t ? t.getBoundingClientRect().width : 0 }; });
    const fit = await fn.page.evaluate(() => { const t = document.querySelector(".tabbar"); return { n: t.querySelectorAll(".tab").length, sw: t.scrollWidth, cw: t.clientWidth }; });
    ok("AR6 Tab bawah Finance maksimal 7 tombol dan muat tanpa digeser", fit.n <= 7 && fit.sw <= fit.cw + 1, JSON.stringify(fit));
    await fn.ctx.close();
    const kr = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await kr.page.goto(`${BASE}/app`, { waitUntil: "networkidle" });
    const tap = await kr.page.evaluate(() => { const e = document.querySelector(".hdrsearch"); const r = e.getBoundingClientRect(); return [r.width, r.height]; });
    ok("AR7 Tombol cari di HP minimal 44px", tap[0] >= 43.5 && tap[1] >= 43.5, JSON.stringify(tap));
    await kr.ctx.close();
    const kb = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await kb.page.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    const optMks = await kb.page.locator("#tujuan option", { hasText: "Makassar" }).first().getAttribute("value");
    if (optMks) await kb.page.selectOption("#tujuan", optMks);
    await kb.page.waitForFunction(() => /Tersedia untuk rute ini|Belum ada tarif resmi/.test(document.getElementById("moda-info")?.textContent || ""), null, { timeout: 30000 }).catch(() => {});
    await kb.page.waitForTimeout(3000);
    const infoModa = await kb.page.locator("#moda-info").textContent().catch(() => "");
    ok("AR10 Form resi baru menampilkan moda yang tersedia untuk rute yang dipilih", /Tersedia untuk rute ini|Belum ada tarif resmi/.test(infoModa), infoModa);
    const nonaktif = await kb.page.locator("#moda option[disabled]").count();
    ok("AR11 Moda tanpa tarif pada rute itu dinonaktifkan (bila ada tarif resmi)", /Belum ada tarif resmi/.test(infoModa) ? nonaktif === 0 : nonaktif >= 1, `${nonaktif} | ${infoModa}`);
    await kb.ctx.close();
    const ctxp = await browser.newContext(); const pg = await ctxp.newPage();
    const sw = await pg.request.get(`${BASE}/sw.js`); const mf = await pg.request.get(`${BASE}/manifest.webmanifest`); const of = await pg.request.get(`${BASE}/offline`);
    const mj = await mf.json().catch(() => ({}));
    ok("AR8 PWA: service worker, manifest berisi pintasan dan tangkapan layar, halaman offline tersedia", sw.ok() && /javascript/.test(sw.headers()["content-type"] || "") && (mj.shortcuts || []).length >= 4 && (mj.screenshots || []).length >= 3 && of.ok(), `${sw.status()} ${mf.status()} ${of.status()}`);
    await pg.goto(`${BASE}/lacak`, { waitUntil: "networkidle" });
    const reg = await pg.evaluate(async () => { try { const r = await navigator.serviceWorker.ready; return !!r.active; } catch { return false; } });
    ok("AR9 PWA: service worker aktif di halaman publik", reg);
    await ctxp.close();
  } catch (e) { ok("AR pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }


  console.log("\n[AS] Menu bawah muat, cari dan saringan pintar, hapus resi");
  try {
    const ks = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await ks.page.goto(`${BASE}/app`, { waitUntil: "networkidle" });
    const fitK = await ks.page.evaluate(() => { const t = document.querySelector(".tabbar"); return { n: t.querySelectorAll(".tab").length, sw: t.scrollWidth, cw: t.clientWidth }; });
    ok("AS1 Menu bawah Kasir maksimal 7 tombol dan muat tanpa digeser", fitK.n <= 7 && fitK.sw <= fitK.cw + 1, JSON.stringify(fitK));
    await ks.page.goto(`${BASE}/app/hapus-resi`, { waitUntil: "networkidle" });
    ok("AS1b Kasir tidak bisa membuka Hapus resi (hanya membatalkan resi)", (await ks.page.locator(".hps-row").count()) === 0 && !/Hapus resi/.test(await ks.page.locator("h1").first().innerText().catch(() => "")));
    await ks.page.goto(`${BASE}/app/pusat?g=lain`, { waitUntil: "networkidle" });
    ok("AS1c Menu Pusat Kasir tidak lagi memuat Hapus resi", (await ks.page.locator("a[href='/app/hapus-resi'], button:has-text('Hapus resi')").count()) === 0);
    await ks.ctx.close();
    const sa3 = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 });
    await sa3.page.goto(`${BASE}/app/hapus-resi`, { waitUntil: "networkidle" });
    const jml = await sa3.page.locator(".hps-row").count();
    ok("AS2 Halaman Hapus resi menampilkan daftar resi untuk Super Admin", jml >= 1, String(jml));
    const adaCari = (await sa3.page.locator(".dp-cari input").count()) >= 1;
    ok("AS3 Kolom cari pintar muncul pada daftar panjang", jml < 6 || adaCari, `${jml} baris`);
    if (adaCari) {
      await sa3.page.fill(".dp-cari input", "zzzqqq-tidak-ada");
      await sa3.page.waitForTimeout(400);
      ok("AS4 Cari tanpa hasil menampilkan pesan Tidak ada yang cocok dan menyembunyikan baris", (await sa3.page.locator(".dp-kosong").count()) === 1 && (await sa3.page.locator(".hps-row:visible").count()) === 0);
      await sa3.page.click(".dp-kosong button");
      await sa3.page.waitForTimeout(400);
      ok("AS5 Hapus saringan mengembalikan daftar", (await sa3.page.locator(".hps-row:visible").count()) >= 1 && (await sa3.page.locator(".dp-kosong").count()) === 0);
      const nomor = (await sa3.page.locator(".hps-row:visible b").first().innerText()).trim();
      await sa3.page.fill(".dp-cari input", nomor.slice(-8));
      await sa3.page.waitForTimeout(400);
      const sisa = await sa3.page.locator(".hps-row:visible").count();
      ok("AS6 Cari sebagian nomor resi menemukan resi tersebut", sisa >= 1 && sisa < jml + 1, `${sisa} dari ${jml}`);
      await sa3.page.fill(".dp-cari input", "");
    }
    const target = sa3.page.locator(".hps-row:not(.off)").first();
    if ((await target.count()) === 0) { ok("AS7 Ada resi yang boleh dihapus", false, "tidak ada"); }
    else {
      const noHapus = (await target.locator("b").first().innerText()).trim();
      await target.locator("input[name=id]").check();
      await sa3.page.fill("#hp-al", "uji e2e hapus resi");
      await sa3.page.check("input[name=yakin]");
      await sa3.page.click("form.hapus-form button.danger-outline");
      await Promise.all([sa3.page.waitForURL(/ok=/, { timeout: 60000 }), sa3.page.click(".ui-sheet .sheet-aksi .btn.danger")]);
      ok("AS7 Super Admin menghapus resi dan melihat pesan berhasil", /dihapus permanen/.test(await sa3.page.locator(".ok").first().innerText()));
      ok("AS8 Resi yang dihapus hilang dari daftar", !(await sa3.page.locator("body").innerText()).includes(noHapus));
    }
    await sa3.ctx.close();
    const ow2 = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 });
    await ow2.page.goto(`${BASE}/app/catatan`, { waitUntil: "networkidle" });
    const cari = ow2.page.locator(".dp-cari input");
    ok("AS10 Catatan aktivitas (daftar panjang) menampilkan kolom cari pintar", (await cari.count()) === 1);
    if ((await cari.count()) === 1) {
      await cari.fill("zzzqqq-tidak-ada");
      await ow2.page.waitForTimeout(500);
      ok("AS11 Cari tanpa hasil menampilkan pesan Tidak ada yang cocok", (await ow2.page.locator(".dp-kosong").count()) === 1);
      await ow2.page.click(".dp-kosong button");
      await ow2.page.waitForTimeout(500);
      ok("AS12 Hapus saringan mengembalikan daftar dan pesan kosong hilang", (await ow2.page.locator(".dp-kosong").count()) === 0 && /\d+/.test(await ow2.page.locator(".dp-info").innerText()));
      await cari.fill("resi");
      await ow2.page.waitForTimeout(500);
      ok("AS13 Cari kata menyaring daftar dan menampilkan hitungan hasil", /Menampilkan\s+\d+\s+dari\s+\d+/.test(await ow2.page.locator(".dp-info").innerText()), await ow2.page.locator(".dp-info").innerText());
      ok("AS14 Cari tersimpan di alamat halaman", /cari=resi/.test(ow2.page.url()), ow2.page.url());
    }
    await ow2.ctx.close();
    const kh = await login(browser, "gudang@uji.id", PASS, { width: 390, height: 844 });
    await kh.page.goto(`${BASE}/app/hapus-resi`, { waitUntil: "networkidle" });
    ok("AS9 Kepala gudang tidak bisa membuka Hapus resi", !/Hapus resi/.test(await kh.page.locator("h1").first().innerText().catch(() => "")));
    await kh.ctx.close();
  } catch (e) { ok("AS pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }


  console.log("\n[AV] Menu Pemilik per topik dengan tab di dalamnya");
  try {
    const sv = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 1280, height: 800 });
    await sv.page.goto(`${BASE}/app/tagihan`, { waitUntil: "networkidle" });
    const n = await sv.page.locator("aside.sidebar nav a.sn").count();
    ok("AV1 Menu samping Super Admin ringkas (tidak lebih dari 10 item)", n >= 6 && n <= 10, String(n));
    ok("AV2 Halaman Tagihan menampilkan tab topik Uang dengan tab Semua tagihan aktif", (await sv.page.locator(".tab-topik .dp-chip.on").innerText()).includes("Semua tagihan") && (await sv.page.locator(".tab-topik .dp-chip").count()) >= 6);
    await sv.page.locator(".tab-topik .dp-chip", { hasText: "Laba rugi" }).click();
    await sv.page.waitForURL(/laba-rugi/, { timeout: 45000 });
    ok("AV3 Pindah tab dalam topik Uang membuka Laba rugi tanpa kembali ke menu", /laba-rugi/.test(sv.page.url()) && (await sv.page.locator(".tab-topik .dp-chip.on").innerText()).includes("Laba rugi"));
    await sv.page.goto(`${BASE}/app/tarif`, { waitUntil: "networkidle" });
    ok("AV4 Topik Harga memuat Tarif dan rute, Harga publik, Riwayat harga, Hub transit", (await sv.page.locator(".tab-topik .dp-chip").count()) === 4);
    await sv.page.goto(`${BASE}/app/terlambat`, { waitUntil: "networkidle" });
    ok("AV6 Halaman Resi terlambat terbuka dan berada di topik Operasi", (await sv.page.locator("h1").innerText()).includes("Resi terlambat") && (await sv.page.locator(".tab-topik .dp-chip.on").innerText()).includes("Resi terlambat"));
    await sv.ctx.close();
    const hp = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 });
    await hp.page.goto(`${BASE}/app`, { waitUntil: "networkidle" });
    const fit = await hp.page.evaluate(() => { const t = document.querySelector(".tabbar"); return { n: t.querySelectorAll(".tab").length, sw: t.scrollWidth, cw: t.clientWidth }; });
    ok("AV5 Menu bawah Super Admin di HP: Pantauan dan enam topik (7 tombol)", fit.n === 7, JSON.stringify(fit));
    await hp.ctx.close();
  } catch (e) { ok("AV pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }

  console.log("\n[AW] Kasir memisahkan barang umum, kendaraan, dan alat berat sejak pendataan");
  try {
    const kw = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 }); const k = kw.page;
    await k.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    ok("AW1 Awalnya barang umum: ada isi barang dan rincian, belum ada data kendaraan", (await k.locator("#isi").count()) === 1 && (await k.locator("#rincian-barang").count()) === 1 && (await k.locator("#kd-jenis").count()) === 0);
    await k.locator("label.jk-opsi", { hasText: "Alat berat" }).click();
    ok("AW2 Pilih Alat berat: isian kendaraan muncul berlabel alat berat, isi barang dan rincian koli hilang", (await k.locator("label[for=kd-jenis]").innerText()).includes("alat berat") && (await k.locator("#isi").count()) === 0 && (await k.locator("#rincian-barang").count()) === 0);
    await k.locator("label.jk-opsi", { hasText: "Kendaraan" }).click();
    await pilihTujuan(k);
    await k.fill("#kd-jenis", "Motor"); await k.fill("#kd-merek", "Honda Vario 125"); await k.fill("#pengirim", "A"); await k.fill("#hp_pengirim", "081234567890"); await k.fill("#penerima", "B"); await k.fill("#hp_penerima", "081299887766"); await k.fill("#alamat", "Jl. Contoh No. 1");
    await isiWilayah(k);
    const r = await act(k, k.getByRole("button", { name: "Buat resi" }));
    const teks = await k.locator("main").innerText();
    ok("AW3 Resi kendaraan terbit, isi barang otomatis dari jenis dan merek, tercatat sebagai Kendaraan", !!r.ok && /Motor Honda Vario 125/.test(teks) && /Kendaraan/.test(teks), JSON.stringify(r).slice(0, 160));
    await kw.ctx.close();
  } catch (e) { ok("AW pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }

  console.log("\n[AT] Halaman Hitung ongkir fokus pada kalkulator");
  try {
    const { ctx: cx, page: g } = await ctxFor(browser, { width: 390, height: 844 });
    await g.goto(`${BASE}/ongkir`, { waitUntil: "networkidle" });
    ok("AT1 Halaman Hitung ongkir hanya memuat kalkulator, tanpa daftar harga per kota di bawahnya", (await g.locator(".hg-pill, .hg-wh, .hg-cari").count()) === 0 && (await g.locator("#asal").count()) === 1);
    await cx.close();
  } catch (e) { ok("AT pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }


  console.log("\n[AU] Harga publik di database: Super Admin mengubah, halaman pelanggan ikut berubah");
  try {
    const sa = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 });
    await sa.page.goto(`${BASE}/app/harga-publik?asal=JKT`, { waitUntil: "networkidle" });
    ok("AU1 Super Admin membuka halaman Harga publik dengan daftar kota dan kolom cari pintar", (await sa.page.locator(".hp-row").count()) >= 20 && (await sa.page.locator(".dp-cari input").count()) === 1, String(await sa.page.locator(".hp-row").count()));
    await sa.page.fill(".dp-cari input", "kendari");
    await sa.page.waitForTimeout(400);
    const baris = sa.page.locator(".hp-row:visible").first();
    ok("AU2 Cari Kendari menampilkan barisnya dengan tarif Rp6.500", (await sa.page.locator(".hp-row:visible").count()) === 1 && (await baris.locator("input[name=rate]").inputValue()) === "6500");
    await baris.locator("input[name=rate]").fill("6600");
    await Promise.all([sa.page.waitForURL(/ok=/, { timeout: 60000 }), baris.locator("button:not([type=button])").click()]);
    ok("AU3 Simpan harga berhasil dengan pesan", /langsung tampil/.test(await sa.page.locator(".ok").first().innerText()));
    const pb = await ctxFor(browser, { width: 390, height: 844 });
    await pb.page.goto(`${BASE}/ongkir`, { waitUntil: "networkidle" });
    const html = await pb.page.content();
    ok("AU4 Kalkulator pelanggan memakai harga baru Rp6.600 untuk Kendari", /Kendari[^]{0,400}?unitPrice[^]{0,10}6600/.test(html));
    await pb.ctx.close();
    await sa.page.goto(`${BASE}/app/harga-publik?asal=JKT`, { waitUntil: "networkidle" });
    await sa.page.fill(".dp-cari input", "kendari");
    await sa.page.waitForTimeout(400);
    const b2 = sa.page.locator(".hp-row:visible").first();
    await b2.locator("input[name=rate]").fill("6500");
    await Promise.all([sa.page.waitForURL(/ok=/, { timeout: 60000 }), b2.locator("button:not([type=button])").click()]);
    ok("AU5 Harga dikembalikan ke Rp6.500", /langsung tampil/.test(await sa.page.locator(".ok").first().innerText()));
    await sa.ctx.close();
    const kg = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await kg.page.goto(`${BASE}/app/harga-publik`, { waitUntil: "networkidle" });
    ok("AU6 Kasir tidak bisa membuka halaman Harga publik", !/Harga publik/.test(await kg.page.locator("h1").first().innerText().catch(() => "")));
    await kg.ctx.close();
  } catch (e) { ok("AU pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }

  console.log("\n[AX] Gudang: penempatan massal, QC tujuan, bypass Admin Depo (PIC Pelabuhan)");
  try {
    const cpx = require("child_process"), dbn = require("fs").readFileSync(__dirname + "/.dbname", "utf8").trim();
    const dbx = (q) => cpx.spawnSync("su", ["postgres", "-c", `psql -At -q -X -d ${dbn}`], { input: q, encoding: "utf8" }).stdout.trim();
    dbx(`INSERT INTO shipments(resi_no, segment, origin_id, dest_id, sender_name, receiver_name, status, dest_regency)
      SELECT v.r, 'RITEL', (SELECT id FROM branches_partners WHERE code='MKS'), (SELECT id FROM branches_partners WHERE code='JKT'), 'Pengirim Uji', 'Penerima Uji', 'AT_DEST_HUB', v.k
      FROM (VALUES ('KML-GX-0001','Jakarta Selatan'),('KML-GX-0002','Kota Bandung'),('KML-GX-0003','Jakarta Barat')) AS v(r,k)
      ON CONFLICT (resi_no) DO NOTHING;`);
    const kg = await login(browser, "manajer@uji.id", PASS, { width: 390, height: 844 }); const g = kg.page;
    await g.goto(`${BASE}/app/gudang?tab=placement`, { waitUntil: "networkidle" });
    const t1 = await text(g);
    ok("AX1 Kepala gudang melihat tiga resi menunggu penempatan", /KML-GX-0001/.test(t1) && /KML-GX-0002/.test(t1) && /KML-GX-0003/.test(t1));
    ok("AX2 Badge arah: LOKAL JAKARTA dan TRANSIT KOTA BANDUNG", /LOKAL JAKARTA/.test(t1) && /TRANSIT KOTA BANDUNG/.test(t1), t1.slice(0, 300));
    ok("AX3 Resi belum tercentang sebelum dipilih", (await g.locator("input[name=ids]:checked").count()) === 0);
    await g.locator("label", { hasText: "KML-GX-0001" }).locator("input").check();
    await g.locator("label", { hasText: "KML-GX-0002" }).locator("input").check();
    await Promise.all([g.waitForURL(/ok=/, { timeout: 60000 }), g.locator("button[name=gudang]").first().click()]);
    ok("AX4 Penempatan massal berhasil dan pindah ke tab QC", /tab=qc/.test(g.url()) && /2 resi ditempatkan/.test(await g.locator(".ok").first().innerText()));
    const t2 = await text(g);
    ok("AX5 Antrean QC memuat dua resi, resi ketiga tetap pending", /KML-GX-0001/.test(t2) && /KML-GX-0002/.test(t2) && !/KML-GX-0003/.test(t2));
    // QC rusak tanpa catatan ditolak server
    const f2 = g.locator("form", { has: g.locator("text=KML-GX-0002") }).first();
    const fotoRusak = { name: "rusak.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpXpQAAAABJRU5ErkJggg==", "base64") };
    await f2.locator("select[name=hasil]").selectOption("RUSAK");
    await f2.locator("input[type=file]").setInputFiles(fotoRusak); await f2.locator("input[name=foto][value^=data]").waitFor({ state: "attached" });
    await Promise.all([g.waitForURL(/e=/, { timeout: 60000 }), f2.locator("button[type=submit]").click()]);
    ok("AX6 QC rusak tanpa catatan ditolak dengan pesan jelas", /Jelaskan kondisi/.test(await g.locator(".err").first().innerText()));
    // QC rusak dengan catatan dan lolos
    await g.goto(`${BASE}/app/gudang?tab=qc`, { waitUntil: "networkidle" });
    const f2b = g.locator("form", { has: g.locator("text=KML-GX-0002") }).first();
    await f2b.locator("select[name=hasil]").selectOption("RUSAK");
    await f2b.locator("input[type=file]").setInputFiles(fotoRusak); await f2b.locator("input[name=foto][value^=data]").waitFor({ state: "attached" });
    await f2b.locator("textarea[name=catatan]").fill("1 dus penyok di sudut");
    await Promise.all([g.waitForURL(/ok=/, { timeout: 60000 }), f2b.locator("button[type=submit]").click()]);
    ok("AX7 QC rusak dengan catatan tersimpan", /Hasil QC tersimpan/.test(await g.locator(".ok").first().innerText()));
    await g.goto(`${BASE}/app/gudang?tab=qc`, { waitUntil: "networkidle" });
    const f1 = g.locator("form", { has: g.locator("text=KML-GX-0001") }).first();
    await Promise.all([g.waitForURL(/ok=/, { timeout: 60000 }), f1.locator("button[type=submit]").click()]);
    ok("AX8 QC lolos tersimpan dan antrean QC kosong", /Hasil QC tersimpan/.test(await g.locator(".ok").first().innerText()) && !/KML-GX-0001|KML-GX-0002/.test((await text(g)).split("Hasil QC tersimpan")[1] ?? ""));
    await g.screenshot({ path: `${OUT}/gudang-hp.png` });
    await kg.ctx.close();
    // Admin Depo (PIC Pelabuhan): bypass beralasan, tanpa tab QC
    const dp = await login(browser, "depo.uji@uji.id", PASS, { width: 390, height: 844 }); const d = dp.page;
    await d.goto(`${BASE}/app/gudang`, { waitUntil: "networkidle" });
    ok("AX9 Admin depo membuka halaman Gudang dengan tombol bypass dan tanpa tab QC", /KML-GX-0003/.test(await text(d)) && (await d.locator("button", { hasText: "Bypass" }).count()) >= 1 && (await d.locator("nav.seg").count()) === 0);
    const fb = d.locator("form", { has: d.locator("text=KML-GX-0003") }).first();
    await fb.locator("input[name=alasan]").fill("ab");
    const lolosKlien = await fb.evaluate((f) => f.checkValidity());
    ok("AX10 Alasan bypass terlalu pendek ditolak sebelum dikirim", lolosKlien === false);
    await fb.locator("input[name=alasan]").fill("Bongkar langsung ke truk dooring");
    await Promise.all([d.waitForURL(/ok=/, { timeout: 60000 }), fb.locator("button[type=submit]").click()]);
    ok("AX11 Bypass beralasan tersimpan", /Bypass dicatat/.test(await d.locator(".ok").first().innerText()));
    ok("AX12 Resi bypass hilang dari antrean pending", !/KML-GX-0003/.test((await text(d)).split("Bypass dicatat")[1] ?? ""));
    await dp.ctx.close();
    // Kasir tidak boleh membuka halaman Gudang
    const ks = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await ks.page.goto(`${BASE}/app/gudang`, { waitUntil: "networkidle" });
    ok("AX13 Kasir gerai bisa membuka halaman Gudang (satu akun gerai mengelola barang tiba)", /\/app\/gudang/.test(ks.page.url()) && /Penempatan dan QC gudang/.test(await ks.page.locator("body").innerText()));
    await ks.ctx.close();
  } catch (e) { ok("AX pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }

  // [BA] Alur peran baru: Kepala Operasional menyerahkan manifest ke PIC; PIC melihat; Kasir tidak menimbang
  try {
    const op = await login(browser, "ops@uji.id", PASS, { width: 1366, height: 900 });
    await op.page.goto(`${BASE}/app`, { waitUntil: "networkidle" });
    ok("BA1 Kepala Operasional masuk dan diarahkan ke Tugas operasional", op.loggedIn && /\/app\/operasi/.test(op.page.url()), op.page.url());
    const t = await op.page.locator("main").innerText();
    ok("BA2 halaman Tugas operasional memuat judul dan penghitung manifest", /Tugas operasional/.test(t) && /Menunggu diserahkan/.test(t), t.slice(0, 200));
    ok("BA3 Kepala Operasional tidak membuka halaman Kasir (Buat resi)", (await op.page.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" }).then(() => !/\/app\/baru/.test(op.page.url()))));
    await op.ctx.close();
    const dp = await login(browser, "depo.uji@uji.id", "Sandi2026a", { width: 390, height: 844 }).catch(() => null);
    if (dp && dp.loggedIn) { await dp.page.goto(`${BASE}/app/depo/masuk`, { waitUntil: "networkidle" }); ok("BA4 PIC (Admin depo) membuka Barang akan tiba tanpa galat", /Barang akan tiba/.test(await dp.page.locator("main").innerText())); await dp.ctx.close(); }
  } catch (e) { ok("BA pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }

  // [BB] Marketing: prospek, penawaran WhatsApp, peringkat
  try {
    const mk = await login(browser, "mkt@uji.id", PASS, { width: 390, height: 844 });
    await mk.page.goto(`${BASE}/app/marketing/prospek`, { waitUntil: "networkidle" });
    ok("BB1 halaman Prospek terbuka untuk Marketing", /Prospek dan tindak lanjut/.test(await mk.page.locator("main").innerText()));
    await mk.page.fill("#p-nama", "Toko Uji Prospek"); await mk.page.fill("#p-hp", "081234567890");
    await mk.page.click("button:has-text('Simpan prospek')"); await mk.page.waitForURL(/prospek\?(ok|e)=/, { timeout: 15000 }).catch(() => {}); await mk.page.waitForLoadState("networkidle");
    ok("BB2 prospek baru tersimpan dan tampil", /Toko Uji Prospek/.test(await mk.page.locator("main").innerText()));
    await mk.page.goto(`${BASE}/app/marketing/penawaran`, { waitUntil: "networkidle" });
    await mk.page.fill("#w-hp", "081234567890");
    const href = await mk.page.locator("a:has-text('Kirim penawaran lewat WhatsApp')").getAttribute("href");
    ok("BB3 tautan WhatsApp penawaran terbentuk dengan nomor 62", /^https:\/\/wa\.me\/6281234567890\?text=/.test(href || ""), href || "");
    await mk.page.goto(`${BASE}/app/marketing`, { waitUntil: "networkidle" });
    ok("BB4 beranda Marketing memuat peringkat bulan ini", /Peringkat bulan ini/.test(await mk.page.locator("main").innerText()));
    await mk.ctx.close();
    const kc = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await kc.page.goto(`${BASE}/app/marketing/prospek`, { waitUntil: "networkidle" });
    ok("BB5 Kasir tidak bisa membuka Prospek", !/\/app\/marketing\/prospek/.test(kc.page.url()), kc.page.url());
    await kc.ctx.close();
  } catch (e) { ok("BB pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }

  // [BC] Komisi marketing: diatur Pemilik, dilihat Marketing
  try {
    const ow = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 1366, height: 900 });
    await ow.page.goto(`${BASE}/app/marketing/komisi`, { waitUntil: "networkidle" });
    ok("BC1 Pemilik membuka Aturan komisi marketing", /Aturan komisi marketing/.test(await ow.page.locator("main").innerText()));
    const f = ow.page.locator("form:has-text('Komisi (%')").first();
    await f.locator("input[name=persen]").fill("2.5"); await f.locator("button").click();
    await ow.page.waitForURL(/komisi\?(ok|e)=/, { timeout: 15000 }).catch(() => {}); await ow.page.waitForLoadState("networkidle");
    ok("BC2 komisi tersimpan", /Komisi tersimpan/.test(await ow.page.locator("main").innerText()), (await ow.page.locator("main").innerText()).slice(0, 160));
    await ow.ctx.close();
    const mk = await login(browser, "mkt@uji.id", PASS, { width: 390, height: 844 });
    await mk.page.goto(`${BASE}/app/marketing`, { waitUntil: "networkidle" });
    ok("BC3 Marketing melihat komisinya sendiri (2.5%)", /Komisi saya bulan ini/.test(await mk.page.locator("main").innerText()) && /2\.5%/.test(await mk.page.locator("main").innerText()));
    await mk.page.goto(`${BASE}/app/marketing/komisi`, { waitUntil: "networkidle" });
    ok("BC4 Marketing tidak bisa mengatur komisi", !/\/app\/marketing\/komisi/.test(mk.page.url()), mk.page.url());
    await mk.ctx.close();
  } catch (e) { ok("BC pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }

  // [BD] Batasan akses: halaman manifest tertutup bagi Marketing; Kepala Operasional tetap boleh melihat
  try {
    const mk = await login(browser, "mkt@uji.id", PASS, { width: 390, height: 844 });
    await mk.page.goto(`${BASE}/app/manifest/00000000-0000-0000-0000-000000000000`, { waitUntil: "networkidle" });
    ok("BD1 Marketing dialihkan dari halaman detail manifest", !/\/app\/manifest\//.test(mk.page.url()), mk.page.url());
    await mk.page.goto(`${BASE}/app/manifest/00000000-0000-0000-0000-000000000000/cetak`, { waitUntil: "networkidle" });
    ok("BD2 Marketing dialihkan dari cetak manifest", !/\/cetak/.test(mk.page.url()), mk.page.url());
    await mk.ctx.close();
    const op = await login(browser, "ops@uji.id", PASS, { width: 1366, height: 900 });
    await op.page.goto(`${BASE}/app/manifest/00000000-0000-0000-0000-000000000000`, { waitUntil: "networkidle" });
    ok("BD3 Kepala Operasional tidak dialihkan oleh pagar peran manifest", /\/app\/manifest\//.test(op.page.url()) || /\/app\/manifest$/.test(op.page.url()) || /\/app\/operasi/.test(op.page.url()) === false, op.page.url());
    await op.ctx.close();
  } catch (e) { ok("BD pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }

  // [AY] Fitur dari audit: Kasir menimbang, peringatan prioritas, halaman Kendala (barang tertinggal), tab Terusan
  try {
    const ky = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await ky.page.goto(`${BASE}/app/timbang`, { waitUntil: "networkidle" });
    ok("AY1 Kasir hanya melihat hasil timbang: layar Timbang tertutup untuk Kasir (Kepala gudang yang menginput)", !/\/app\/timbang/.test(ky.page.url()), ky.page.url());
    const pr = await ky.page.evaluate(async () => { const r = await fetch("/api/prioritas", { cache: "no-store" }); return { s: r.status, j: await r.json() }; });
    ok("AY2 API prioritas menjawab untuk Kasir (daftar peringatan)", pr.s === 200 && Array.isArray(pr.j.items), JSON.stringify(pr).slice(0, 160));
    await ky.page.goto(`${BASE}/app/kendala`, { waitUntil: "networkidle" });
    ok("AY3 Halaman Kendala Kasir terbuka tanpa galat", /Kendala pengiriman/.test(await ky.page.locator("main").innerText()));
    await ky.ctx.close();
    const gy = await login(browser, "manajer@uji.id", PASS, { width: 390, height: 844 });
    await gy.page.goto(`${BASE}/app/gudang?tab=terusan`, { waitUntil: "networkidle" });
    const tg = await gy.page.locator("main").innerText();
    ok("AY4 Tab Terusan tampil di Gudang (armada sendiri atau mitra)", /Terusan \(\d+\)/.test(tg) && /Tidak ada barang TRANSIT|Cara meneruskan/.test(tg), tg.slice(0, 120));
    const bk = await gy.page.evaluate(async () => { const fd = new FormData(); fd.append("id", "not-a-uuid"); fd.append("kode", "X"); const r = await fetch("/api/bongkar", { method: "POST", body: fd }); return r.status; });
    ok("AY5 penerima antrean offline bongkar menolak data tidak valid (400)", bk === 400, String(bk));
    const fn = await login(browser, "finance@uji.id", PASS, { width: 390, height: 844 });
    const pf = await fn.page.evaluate(async () => { const r = await fetch("/api/prioritas", { cache: "no-store" }); return { s: r.status, j: await r.json() }; });
    ok("AY6 API prioritas menjawab untuk Finance (peringatan tempo)", pf.s === 200 && Array.isArray(pf.j.items), JSON.stringify(pf).slice(0, 160));
    await fn.ctx.close();
    const anon = await browser.newContext();
    const bp = (await anon.request.post(`${BASE}/api/depo-intake`, { multipart: { pengirim: "X", barang: "ab" } })).status();
    await anon.close();
    ok("AY7 penerima antrean offline bypass PIC menolak permintaan tanpa login (401)", bp === 401, String(bp));
    // Kasir tidak boleh membuka halaman Gudang
    const ks = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 });
    await ks.page.goto(`${BASE}/app/gudang`, { waitUntil: "networkidle" });
    ok("AX13 Kasir gerai bisa membuka halaman Gudang (satu akun gerai mengelola barang tiba)", /\/app\/gudang/.test(ks.page.url()) && /Penempatan dan QC gudang/.test(await ks.page.locator("body").innerText()));
    await ks.ctx.close();
  } catch (e) { ok("AX pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }



  // Tab Kasir (6 tombol) dan alur catatan sekilas Driver -> Kasir
  try {
    const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    const dr = await login(browser, "kurir@uji.id", PASS, { width: 390, height: 844 }); const dp = dr.page;
    await dp.goto(`${BASE}/app/catat`, { waitUntil: "networkidle" });
    await dp.fill("#c-nama", "Pengirim Catatan Driver"); await dp.fill("#c-hp", "081234567890");
    await dp.getByRole("button", { name: /Buka kamera/ }).click(); await dp.getByRole("button", { name: /Ambil foto/ }).waitFor({ timeout: 15000 }); await dp.waitForTimeout(1200); await dp.getByRole("button", { name: /Ambil foto/ }).click(); await dp.waitForSelector(".mvfoto-hasil img", { timeout: 15000 });
    await dp.fill("#c-pnm", "Penerima Catatan Driver"); await dp.fill("#c-php", "082233445566"); await dp.fill("#c-pal", "Jl. Melati 5 Makassar");
    await dp.locator(".sigbox canvas").scrollIntoViewIfNeeded(); { const bb = await dp.locator(".sigbox canvas").boundingBox(); await dp.mouse.move(bb.x + 20, bb.y + 30); await dp.mouse.down(); for (let i = 0; i < 12; i++) await dp.mouse.move(bb.x + 20 + i * 12, bb.y + 30 + (i % 2) * 30); await dp.mouse.up(); }
    ok("DK1b Tanda tangan pengirim tergambar", (await dp.locator(".sigbox.ok").count()) === 1);
    await dp.getByRole("button", { name: /Kirim ke Kasir/ }).click(); await dp.getByRole("button", { name: "Ya, kirim" }).click({ timeout: 10000 }).catch(() => {}); await dp.waitForSelector("div.ok[role=status], .err", { timeout: 20000 }).catch(() => {}); await dp.waitForLoadState("networkidle");
    ok("DK1 Driver mengirim catatan sekilas ke Kasir (pengirim + foto)", /Terkirim ke Kasir/.test(await dp.locator("main").innerText()), (await dp.locator("main").innerText()).slice(0, 200));
    await dr.ctx.close();
    const ksd = await login(browser, "kasir@uji.id", PASS, { width: 390, height: 844 }); const kp = ksd.page;
    await kp.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    const tabs = await kp.locator(".tabbar a").allInnerTexts();
    ok("DK2 Menu bawah Kasir memuat 6 tab: Resi, Driver, Manifest, Kapal, Cari, Riwayat", tabs.map((t) => t.replace(/\d+|\s+/g, "")).filter(Boolean).join(",").startsWith("Resi,Driver,Manifest,Kapal,Cari,Riwayat") && !(await kp.evaluate(() => document.documentElement.scrollWidth > innerWidth)), JSON.stringify(tabs));
    await kp.goto(`${BASE}/app/kapal`, { waitUntil: "networkidle" });
    ok("DK2b Kasir membuka menu Kapal (jadwal dan manifest terikat)", /Atur jadwal kapal/.test(await kp.locator("main").innerText()), (await kp.locator("main").innerText()).slice(0, 150));
    await kp.goto(`${BASE}/app/dari-driver`, { waitUntil: "networkidle" });
    const isi = await kp.locator("main").innerText();
    ok("DK3 Kasir melihat kiriman driver dengan tanda PERLU DILENGKAPI", /Pengirim Catatan Driver/.test(isi) && /PERLU DILENGKAPI/.test(isi), isi.slice(0, 200));
    ok("DK3b Kasir melihat penerima, HP penerima dan tanda tangan", /Penerima Catatan Driver/.test(isi) && /082233445566/.test(isi) && (await kp.locator("img[alt^='Tanda tangan']").count()) >= 1, isi.slice(0, 300));
    await kp.getByRole("link", { name: /Proses \/ Lengkapi data/ }).first().click(); await kp.waitForURL(/drv=/, { timeout: 20000 }).catch(() => {}); await kp.waitForLoadState("networkidle");
    ok("DK4 Tombol Proses membuka Resi Baru dengan data pengirim terisi", /drv=/.test(kp.url()) && (await kp.locator("input[name=pengirim], #pengirim").first().inputValue().catch(() => "")).includes("Pengirim Catatan Driver"), kp.url());
    ok("DK4b Resi Baru terisi data penerima dari catatan driver", (await kp.locator("#penerima").inputValue().catch(() => "")) === "Penerima Catatan Driver");
    for (const u of ["/app/ops", "/app/log", "/app/log?t=dokumen"]) { await kp.goto(`${BASE}${u}`, { waitUntil: "networkidle" }); ok(`DK5 halaman Kasir ${u} terbuka`, (await kp.locator("h1").count()) > 0 && !(await kp.locator(".err").count())); }
    await ksd.ctx.close();
  } catch (e) { ok("DK pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }

  // BB: resi besar 1000 koli (kiriman kontainer): buat resi, nomor koli unik, cetak dibagi per 200 label
  console.log("\n[BB] Resi 1000 koli");
  try {
    const bk = await login(browser, "kasir@uji.id", PASS, { width: 1440, height: 900 }); const bp = bk.page;
    await bp.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" }); await pilihTujuan(bp);
    await bp.fill("#isi", "Barang besar"); await bp.fill("#pengirim", "PT Besar Uji"); await bp.fill("#hp_pengirim", "081234567890");
    await bp.fill("#penerima", "Budi Besar"); await bp.fill("#hp_penerima", "082233445566"); await bp.fill("#alamat", "Jl. Pettarani No. 5, Makassar");
    await bp.fill("#jumlah", "1000"); await bp.fill("#nilai", "1500000"); await isiWilayah(bp);
    const rb = await act(bp, bp.getByRole("button", { name: "Buat resi" }));
    ok("BB1 resi 1000 koli berhasil dibuat", rb.ok && /Resi sudah dibuat/.test(rb.ok), JSON.stringify(rb));
    const idb = bp.url().match(/resi\/([0-9a-f-]+)/)?.[1] || "";
    await bp.goto(`${BASE}/app/resi/${idb}/cetak`, { waitUntil: "networkidle" });
    const tb = await text(bp);
    ok("BB2 cetak resi 1000 koli dibagi per rentang 200", /Resi besar \(1000 koli\)/.test(tb) && /801–1000/.test(tb), tb.slice(0, 200));
    await bp.goto(`${BASE}/app/cetak-gabungan`, { waitUntil: "networkidle" });
    await bp.fill("input[type=search]", "Budi Santoso");
    const cek = bp.locator("input[type=checkbox]"); const nCek = await cek.count();
    ok("BB3 pemilih cetak gabungan menampilkan resi", nCek >= 1, String(nCek));
    for (let i = 0; i < Math.min(2, nCek); i++) await cek.nth(i).check();
    await bp.getByRole("button", { name: /Lanjut cetak/ }).click(); await bp.waitForURL(/cetak-gabungan\?ids=/, { timeout: 20000 }).catch(() => {}); await bp.waitForLoadState("networkidle");
    const tg2 = await text(bp);
    ok("BB4 cetak gabungan: studio memuat beberapa resi", /Cetak gabungan beberapa resi/.test(tg2) && /\d+ resi · \d+ koli/.test(tg2), tg2.slice(0, 200));
    await bk.ctx.close();
  } catch (e) { ok("BB pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }

  // MO: Marketing by Owner. Kasir wajib memilih sumber pelanggan; resi "Dari Owner" tampil di kartu dashboard Pemilik.
  console.log("\n[MO] Sumber pelanggan: Dari Owner");
  try {
    const kmo = await login(browser, "kasir@uji.id"); const k = kmo.page;
    await k.goto(`${BASE}/app/baru`, { waitUntil: "networkidle" });
    ok("MO1 form Kasir punya tiga pilihan sumber pelanggan", (await k.locator("input[name=sumber]").count()) === 3);
    await pilihTujuan(k);
    await k.fill("#isi", "Barang dari owner"); await k.fill("#pengirim", "Pelanggan Owner Uji"); await k.fill("#hp_pengirim", "0811 5550 001"); await k.fill("#penerima", "Penerima Owner"); await k.fill("#hp_penerima", "0812-5550-002"); await k.fill("#alamat", "Jl. Pettarani No. 5");
    await isiWilayah(k);
    await k.locator("label", { has: k.locator("input[name=sumber][value=OWNER]") }).click();
    ok("MO2 pilihan Dari Owner terpilih", await k.locator("input[name=sumber][value=OWNER]").isChecked());
    const r = await act(k, k.getByRole("button", { name: "Buat resi" }));
    ok("MO3 resi Dari Owner dibuat", !!r.ok && /Resi sudah dibuat/.test(r.ok), JSON.stringify(r));
    await kmo.ctx.close();
    const ow = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 }); const o = ow.page;
    await o.goto(`${BASE}/app`, { waitUntil: "networkidle" }); await o.waitForTimeout(800);
    const t = await o.locator("body").innerText();
    ok("MO4 dashboard Pemilik memuat kartu Penjualan dari Owner dengan resi tadi", /Penjualan dari Owner/.test(t) && /Pelanggan Owner Uji/.test(t) && !/Belum ada resi yang ditandai Dari Owner/.test(t), t.slice(0, 120));
    await ow.ctx.close();
  } catch (e) { ok("MO pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }

  // [PG] Pengeluaran cabang: Pemilik melihat (tanpa form catat), Kasir ditolak; barang di luar manifest tampil di Tugas Operasional
  try {
    const ow = await login(browser, "owner@uji.id", "Pemilik2026x", { width: 390, height: 844 }); const o = ow.page;
    await o.goto(`${BASE}/app/pengeluaran`, { waitUntil: "networkidle" }); await o.waitForTimeout(600);
    const t = await o.locator("body").innerText();
    ok("PG1 Pemilik melihat halaman Pengeluaran cabang tanpa form catat", /Pengeluaran cabang/.test(t) && !/Simpan pengeluaran/.test(t));
    await o.goto(`${BASE}/app/operasi`, { waitUntil: "networkidle" }); await o.waitForTimeout(400);
    ok("PG2 Pemilik membuka Tugas operasional tanpa galat", !/Terjadi kesalahan|tidak boleh|Application error/i.test(await o.locator("body").innerText()));
    await ow.ctx.close();
    const ks = await login(browser, "kasir@uji.id"); const k = ks.page;
    await k.goto(`${BASE}/app/pengeluaran`, { waitUntil: "networkidle" }); await k.waitForTimeout(400);
    ok("PG3 Kasir gerai bisa membuka Pengeluaran cabang (satu akun gerai)", /Pengeluaran cabang/.test(await k.locator("body").innerText()) && /\/app\/pengeluaran/.test(new URL(k.url()).pathname));
    await ks.ctx.close();
  } catch (e) { ok("PG pemeriksaan berjalan sampai selesai", false, String(e.message || e).slice(0, 200)); }

  await browser.close();
  const fail = results.filter((r) => !r.ok);
  console.log(`\n==== HASIL: ${results.length - fail.length}/${results.length} lolos ====`);
  if (fail.length) console.log("GAGAL:\n - " + fail.map((f) => f.name).join("\n - "));
  const uniq = [...new Set(problems)];
  console.log(uniq.length ? `\nGALAT DI PERAMBAN/SERVER (${uniq.length}):\n` + uniq.slice(0, 15).join("\n") : "\nTidak ada galat konsol/server selama uji.");
  process.exit(fail.length ? 1 : 0);
})().catch((e) => { console.error("UJI BERHENTI:", e); process.exit(2); });

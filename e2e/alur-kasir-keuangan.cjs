// Uji alur Kasir dan Keuangan (migrasi 103-106): bayar di loket, tutup kas, invoice hanya Finance Pusat, gerbang bayar cabang tujuan,
// PKS Net 30 + Tagih WhatsApp, serah dokumen ke Kasir. Jalankan setelah e2e/setup.sh, fake-supabase (:54321) dan server (:3100).
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const BASE = process.env.BASE || "http://localhost:3100", PASS = "Test1234";
const DB = fs.readFileSync(__dirname + "/.dbname", "utf8").trim();
let gagal = 0;
const ok = (n, c, d) => { console.log((c ? "OK   " : "GAGAL") + " " + n + (!c && d ? "  -> " + d : "")); if (!c) gagal++; };
const sql = (q) => execFileSync("su", ["postgres", "-c", `psql -d ${DB} -v ON_ERROR_STOP=1 -qAtX`], { input: q, encoding: "utf8" }).trim();
// Jalankan SQL sebagai pengguna aplikasi (jalur resmi fungsi RPC), mengembalikan kolom pertama baris terakhir.
const asUser = (email, q) => sql(`SELECT set_config('request.jwt.claim.sub', (SELECT id::text FROM auth.users WHERE email='${email}'), false); SET ROLE authenticated; ${q}`).split("\n").pop();
async function login(b, email) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
  await p.goto(BASE + "/masuk"); await p.fill("#email", email); await p.fill("#password", PASS); await p.click("button.shine");
  await p.waitForURL(/\/app/, { timeout: 15000 }).catch(() => {}); return p;
}
const isi = async (p) => (await p.content()).replace(/<!-- -->/g, "");
const sepat = async (p, n) => ok(n + ": tanpa geser samping", !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)));
const area = `'{"province":"Sulawesi Selatan","regency":"Kota Makassar","district":"Panakkukang","village":"Pandang","code":"73.71.07.1001"}'::jsonb`;
let MKS = null;
const resi = (nama, extra, company = "NULL", veh = "NULL") => `SELECT public.create_shipment_full('${MKS}'::uuid,'LAUT','${nama}','0811','Penerima','0822','Jl. Pettarani No. 1, Makassar',${area},1,NULL,NULL,'DROPOFF',NULL,${company},${veh},'{"contents":"Mebel","extra":${extra}}'::jsonb)->>'id';`;

(async () => {
  MKS = sql("SELECT id FROM branches_partners WHERE code='MKS'");
  // ---- Akun uji ----
  sql(`INSERT INTO staff_invites(email, full_name, role, branch_id) VALUES
    ('finpusat@uji.id','Finance Pusat Uji','FINANCE',NULL),
    ('fkeu.mks@uji.id','Admin Keuangan Makassar','FINANCE_CABANG',(SELECT id FROM branches_partners WHERE code='MKS')) ON CONFLICT (email) DO NOTHING;
    INSERT INTO auth.users(id,email,encrypted_password,email_confirmed_at,aud,role,raw_app_meta_data,raw_user_meta_data)
    SELECT gen_random_uuid(), email, extensions.crypt('Test1234', extensions.gen_salt('bf')), now(), 'authenticated','authenticated','{}','{}' FROM staff_invites WHERE email IN ('finpusat@uji.id','fkeu.mks@uji.id') AND used_at IS NULL AND NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.email=staff_invites.email);`);
  // ---- Resi uji (dibuat Kasir Jakarta) ----
  const r1 = asUser("kasir@uji.id", resi("Pengirim Retail Uji", '{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}'));
  const veh = asUser("kasir@uji.id", resi("Pengirim Mobil Uji", '{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":false,"caraBayar":"TRANSFER"}', "NULL", `'{"kategori":"KENDARAAN","jenis":"Sedan","nopol":"B 1234 XY"}'::jsonb`));
  const co = sql(`SELECT public.owner_save_customer(NULL,'PT Mitra PKS Uji','Bu Pic','081234567890','pic@pks.id','Jakarta',30,0,'ACTIVE',NULL)::text FROM (SELECT set_config('request.jwt.claim.sub',(SELECT id::text FROM auth.users WHERE email='owner@uji.id'),false)) x;`).split("\n").pop();
  const pks = asUser("kasir@uji.id", resi("PT Mitra PKS Uji", '{"asuransi":false,"packingKayu":"TIDAK_PERLU","ketentuanSetuju":true,"ketentuanVer":1,"suratJalanKembali":true,"caraBayar":"TRANSFER"}', `'${co}'::uuid`));
  sql(`UPDATE shipment_items SET weight_kg=40 WHERE shipment_id IN ('${r1}','${pks}'); UPDATE shipments SET status='SORTED_INVOICED' WHERE id IN ('${r1}','${pks}');`);
  ok("kendaraan langsung SORTED_INVOICED tanpa timbang", sql(`SELECT status FROM shipments WHERE id='${veh}'`) === "SORTED_INVOICED");

  const b = await chromium.launch();
  // ---- Kasir ----
  const ks = await login(b, "kasir@uji.id");
  await ks.goto(BASE + "/app", { waitUntil: "networkidle" });
  const home = await isi(ks);
  ok("beranda Kasir: ada Tutup kas, tanpa Pelanggan langganan dan Kepuasan", /Tutup kas/.test(home) && !/Pelanggan langganan/.test(home) && !/Kepuasan pelanggan/.test(home));
  ok("menu bawah Kasir tanpa tombol Tagihan, ada Serah", (await ks.locator('nav a[href="/app/tagihan"]').count()) === 0 && (await ks.locator('nav a[href="/app/serah"]').count()) > 0);
  await ks.goto(BASE + "/app/tagihan", { waitUntil: "networkidle" });
  ok("Kasir tidak bisa membuka daftar Tagihan", !/\/app\/tagihan/.test(ks.url()));
  await ks.goto(BASE + `/app/resi/${r1}`, { waitUntil: "networkidle" });
  ok("resi Kasir: tidak ada form invoice", (await ks.locator("#inv-jumlah").count()) === 0);
  ok("resi Kasir: ada kartu Pembayaran dengan status Belum bayar", /Catat pembayaran di loket/.test(await isi(ks)) && /Belum bayar/.test(await isi(ks)));
  await ks.fill("#by-jumlah", "60000");
  await ks.getByRole("button", { name: "Catat pembayaran di loket" }).click(); await ks.waitForLoadState("networkidle"); await ks.waitForTimeout(600);
  ok("Kasir mencatat pembayaran loket", /Pembayaran di loket tercatat/.test(await isi(ks)), (await ks.locator(".err").allInnerTexts()).join("|"));
  await sepat(ks, "resi Kasir 390px");
  await ks.goto(BASE + "/app/kas", { waitUntil: "networkidle" });
  ok("Tutup kas: tunai belum ditutup Rp60.000", /60\.000/.test(await isi(ks)));
  await ks.fill("#dihitung", "55000");
  await ks.getByRole("button", { name: "Tutup kas" }).click(); await ks.waitForLoadState("networkidle"); await ks.waitForTimeout(600);
  ok("selisih tanpa catatan ditolak", /berbeda/.test(await isi(ks)), (await ks.locator(".err").allInnerTexts()).join("|"));
  await ks.fill("#dihitung", "55000"); await ks.fill("#catatan", "Kembalian pelanggan");
  await ks.getByRole("button", { name: "Tutup kas" }).click(); await ks.waitForLoadState("networkidle"); await ks.waitForTimeout(600);
  ok("Kasir menutup kas dengan catatan", /Kas ditutup/.test(await isi(ks)), (await ks.locator(".err").allInnerTexts()).join("|"));
  await sepat(ks, "Tutup kas 390px");
  await ks.goto(BASE + "/app/kendala", { waitUntil: "networkidle" });
  ok("Kasir membuka Kendala", /Kendala/.test(await isi(ks)) && /\/app\/kendala/.test(ks.url()));
  await ks.goto(BASE + "/app/cod", { waitUntil: "networkidle" });
  ok("Kasir membuka COD (baca saja)", /Setoran COD/.test(await isi(ks)) && (await ks.getByRole("button", { name: /Konfirmasi uang diterima/ }).count()) === 0);
  await ks.goto(BASE + "/app/baru", { waitUntil: "networkidle" });
  ok("form Resi baru memuat kolom pengirim bersaran", (await ks.locator("#pengirim").count()) === 1 && (await ks.locator("#hp_pengirim").count()) === 1);
  await ks.goto(BASE + "/app/pusat", { waitUntil: "networkidle" });
  ok("Pusat Kasir: tidak ada Manifest dan Arus ganda", !/Manifest muatan/.test(await isi(ks)) && !/Barang masuk dan keluar/.test(await isi(ks)));

  // ---- Finance Pusat ----
  const fp = await login(b, "finpusat@uji.id");
  await fp.goto(BASE + "/app/kas", { waitUntil: "networkidle" });
  ok("Finance Pusat melihat tutup kas cabang menunggu dicocokkan", /Menunggu dicocokkan/.test(await isi(fp)) && /Kembalian pelanggan/.test(await isi(fp)));
  await fp.getByRole("button", { name: "Sudah cocok" }).first().click(); await fp.waitForLoadState("networkidle"); await fp.waitForTimeout(600);
  ok("Finance mencocokkan kas", /Penutupan kas dicatat/.test(await isi(fp)), (await fp.locator(".err").allInnerTexts()).join("|"));
  await fp.goto(BASE + `/app/resi/${r1}`, { waitUntil: "networkidle" });
  ok("Finance Pusat melihat form invoice", (await fp.locator("#inv-jumlah").count()) === 1);
  await fp.fill("#inv-harga", "2500");
  await fp.getByRole("button", { name: /Terbitkan (ulang )?invoice/ }).click(); await fp.waitForLoadState("networkidle"); await fp.waitForTimeout(800);
  ok("Finance menerbitkan invoice (40 kg x 2.500 = 100.000)", /Rp100\.000/.test(await isi(fp)), (await fp.locator(".err").allInnerTexts()).join("|"));
  ok("pembayaran loket Rp60.000 otomatis teralokasi (sisa Rp40.000)", sql(`SELECT 100000 - coalesce(sum(pa.amount),0) FROM payment_allocations pa JOIN invoices i ON i.id=pa.invoice_id WHERE i.shipment_id='${r1}'`) === "40000");

  // ---- Gerbang bayar cabang tujuan ----
  sql(`UPDATE shipments SET status='AT_DEST_HUB' WHERE id='${r1}';`);
  let terkunci = "";
  try { asUser("owner@uji.id", `SELECT public.advance_shipment('${r1}','OUT_FOR_DELIVERY');`); } catch (e) { terkunci = String(e.stderr || e.message); }
  ok("barang retail belum bayar terkunci untuk diantar", /terkunci/.test(terkunci), terkunci.slice(0, 120));
  const fm = await login(b, "fkeu.mks@uji.id");
  await fm.goto(BASE + "/app/bayar-tujuan", { waitUntil: "networkidle" });
  ok("Admin Keuangan Makassar melihat resi terkunci", /Belum bayar/.test(await isi(fm)));
  await sepat(fm, "Bayar tujuan 390px");
  await fm.selectOption(`#m-${r1}`, "TUNAI"); await fm.fill(`#j-${r1}`, "40000");
  await fm.getByRole("button", { name: "Tandai Sudah Bayar" }).first().click(); await fm.waitForLoadState("networkidle"); await fm.waitForTimeout(600);
  ok("Admin Keuangan menandai Sudah Bayar", /ditandai Sudah Bayar/.test(await isi(fm)), (await fm.locator(".err").allInnerTexts()).join("|"));
  await fm.goto(BASE + "/app/tagihan", { waitUntil: "networkidle" });
  ok("Admin Keuangan cabang tidak bisa membuka Tagihan (tidak menerbitkan invoice)", !/\/app\/tagihan/.test(fm.url()));
  let lolos = "";
  try { lolos = asUser("owner@uji.id", `SELECT public.advance_shipment('${r1}','OUT_FOR_DELIVERY')->>'status';`); } catch (e) { lolos = String(e.stderr || e.message); }
  ok("setelah Sudah Bayar barang boleh diantar", /OUT_FOR_DELIVERY/.test(lolos), lolos.slice(0, 120));

  // ---- PKS: Net 30, antrean, Tagih WhatsApp ----
  sql(`UPDATE shipments SET status='DELIVERED' WHERE id='${pks}';`);
  await fp.goto(BASE + "/app/keuangan/belum-ditagih", { waitUntil: "networkidle" });
  ok("antrean PKS: resi menunggu surat jalan kembali", /Menunggu surat jalan kembali \(1\)/.test(await isi(fp)));
  // Surat jalan kembali kini dicatat lewat RPC (UI Kasir dihapus; penerimaan dokumen ada di cabang terkait)
  // Catatan: kasir_terima_dokumen adalah RPC warisan (UI Kasir sudah dihapus); dipakai di sini hanya untuk menyiapkan data uji.
  let sj = ""; try { sj = asUser("kasir@uji.id", `SELECT public.kasir_terima_dokumen('${pks}','SJ_KEMBALI','Kurir Budi')->>'ok';`); } catch (e) { sj = String(e.stderr || e.message); }
  ok("Surat Jalan Kembali tercatat (RPC)", !/ERROR/i.test(sj), sj.slice(0, 120));
  ok("halaman Serah Kasir tidak lagi memuat form Dokumen diterima", !/Dokumen diterima Kasir/.test(await (async () => { await ks.goto(BASE + "/app/serah", { waitUntil: "networkidle" }); return isi(ks); })()));
  await fp.goto(BASE + "/app/keuangan/belum-ditagih", { waitUntil: "networkidle" });
  ok("antrean Siap terbit invoice PKS memuat mitra dan 30 hari", /Siap terbit invoice/.test(await isi(fp)) && /PT Mitra PKS Uji/.test(await isi(fp)) && /30 hari lagi/.test(await isi(fp)));
  await fp.goto(BASE + `/app/resi/${pks}`, { waitUntil: "networkidle" });
  await fp.fill("#inv-harga", "3000");
  await fp.getByRole("button", { name: /Terbitkan (ulang )?invoice/ }).click(); await fp.waitForLoadState("networkidle"); await fp.waitForTimeout(800);
  ok("Finance menerbitkan invoice PKS", /Rp120\.000/.test(await isi(fp)), (await fp.locator(".err").allInnerTexts()).join("|"));
  await fp.goto(BASE + "/app/tagihan", { waitUntil: "networkidle" });
  const wa = await fp.locator('a:has-text("Tagih via WhatsApp")').first().getAttribute("href").catch(() => null);
  ok("tombol Tagih via WhatsApp ke PIC mitra", !!wa && /wa\.me\/6281234567890/.test(wa));
  const pesan = wa ? decodeURIComponent(wa.split("text=")[1] || "") : "";
  ok("pesan WA memuat mitra, invoice, resi, nominal, jatuh tempo", /PT Mitra PKS Uji/.test(pesan) && /INV-/.test(pesan) && /KML|KLX/.test(pesan) && /120\.000/.test(pesan) && /Jatuh tempo/.test(pesan), pesan.slice(0, 200));
  await sepat(fp, "Tagihan Finance 390px");

  // ---- Finance cabang: menu ----
  await fm.goto(BASE + "/app", { waitUntil: "networkidle" });
  ok("menu Admin Keuangan Cabang: Bayar tujuan dan Kas", (await fm.locator('nav a[href="/app/bayar-tujuan"]').count()) > 0 && (await fm.locator('nav a[href="/app/kas"]').count()) > 0);
  await b.close();
  console.log(gagal ? `${gagal} GAGAL` : "SEMUA OK"); process.exit(gagal ? 1 : 0);
})();

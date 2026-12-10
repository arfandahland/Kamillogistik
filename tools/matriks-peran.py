#!/usr/bin/env python3
"""Membuat docs/MATRIKS-PERAN.md dari kode: peran yang boleh membuka tiap halaman petugas (/app/...).
Pemakaian dari akar repositori: python3 tools/matriks-peran.py
Hak akses sebenarnya tetap dijaga di database (require_role pada fungsi RPC); tabel ini hanya pagar di halaman."""
import glob, re, datetime

LABEL = {"SUPER_ADMIN": "Super Admin", "OWNER": "Pemilik (pantau)", "HRD": "HRD", "FINANCE": "Finance Pusat", "FINANCE_CABANG": "Admin Keuangan Cabang", "KEPALA_CABANG": "Kepala Cabang (lihat saja)", "CS_SALES": "CS/Sales", "DISPATCHER": "Dispatcher", "KONTEN": "Konten",
         "HUB_MANAGER": "Kepala gudang", "MITRA_POS": "Kasir", "DEPO": "PIC (Admin depo)", "DRIVER": "Driver (Kurir)", "WAREHOUSE": "Staf gudang (tanpa akun)", "MARKETING": "Marketing", "KEPALA_OPS": "Kepala Operasional",
         "CONTAINER_DRIVER": "Sopir kontainer", "MV": "MV", "MV_MASTER": "MV Master"}
ORDER = list(LABEL)
# Konstanta peran bernama (mis. MV_BACA) dibaca dari kode: export const NAMA = ["A", "B"];
KONST = {}
for f in glob.glob("apps/web/src/**/*.ts*", recursive=True) + glob.glob("packages/core/src/**/*.ts", recursive=True):
    for nm, isi in re.findall(r"(?:export )?const ([A-Z_]+)(?::[^=]+)? = \[([^\]]*)\]", open(f).read()):
        KONST[nm] = re.findall(r'"([A-Z_]+)"', isi)
baris = []
for p in sorted(glob.glob("apps/web/src/app/app/**/page.tsx", recursive=True)):
    s = open(p).read()
    d = "/app/" + p.split("/app/app/", 1)[1].replace("/page.tsx", "").replace("page.tsx", "")
    d = d.rstrip("/") or "/app"
    m = re.search(r"requireRole\(\[([^\]]*)\]", s)
    if m: r = re.findall(r'"([A-Z_]+)"', m.group(1)); ket = ""
    elif (mk := re.search(r"requireRole\(([A-Z_]+)\)", s)) and mk.group(1) in KONST: r = KONST[mk.group(1)]; ket = f"memakai {mk.group(1)}"
    elif (mr := re.search(r"!([A-Z_]+)\.includes\([^)]*\)\)? ?(?:\{ ?)?redirect\(", s)) and mr.group(1) in KONST: r = KONST[mr.group(1)]; ket = f"pagar redirect: {mr.group(1)}"
    elif "requireOwnerView" in s: r = ["SUPER_ADMIN", "OWNER"]; ket = ""
    elif "requireOwner(" in s: r = ["SUPER_ADMIN"]; ket = ""
    else: r = []; ket = "tanpa pagar di halaman (dijaga database / menu)"
    baris.append((d, r, ket))

out = ["# Matriks peran × halaman", "",
       f"Dibuat otomatis dari kode pada {datetime.date.today().isoformat()} oleh `tools/matriks-peran.py`. Jangan diedit tangan; jalankan ulang skripnya setelah mengubah `requireRole`.", "",
       "Ini pagar di tingkat halaman. Izin sebenarnya dijaga lagi di database: tiap fungsi RPC memanggil `require_role(...)` dan tabel dilindungi RLS. Pemilik (OWNER) hanya memantau; pengelolaan ada di Super Admin.", "",
       "Tanda: ✔ boleh membuka · kosong = tidak. Halaman tanpa pagar (kolom terakhir) terbuka untuk semua petugas yang masuk, lalu data dan aksinya dibatasi database.", "",
       "| Halaman | " + " | ".join(LABEL[x] for x in ORDER) + " | Catatan |", "|---|" + "---|" * (len(ORDER) + 1)]
for d, r, ket in baris:
    sel = ["✔" if x in r else "" for x in ORDER]
    if not r: sel = ["·"] * len(ORDER)
    out.append(f"| `{d}` | " + " | ".join(sel) + f" | {ket} |")
out += ["", "`·` = tidak ada pagar di halaman.", ""]
open("docs/MATRIKS-PERAN.md", "w").write("\n".join(out))
print(len(baris), "halaman")

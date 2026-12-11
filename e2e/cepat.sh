#!/usr/bin/env bash
# Jalur CEPAT untuk iterasi tampilan: tanpa build produksi, tanpa uji penuh (detik, bukan puluhan menit).
# Pakai:  bash e2e/cepat.sh mulai            -> siapkan DB uji + tiruan Supabase + `next dev` (sekali; perubahan kode langsung terlihat)
#         bash e2e/cepat.sh lihat kepala_gudang,kasir   -> tangkapan layar HP+desktop peran itu ke /tmp/audit
#         bash e2e/cepat.sh henti
# Uji penuh (e2e/run.sh) hanya dijalankan SEKALI sebelum deploy produksi.
set -euo pipefail
cd "$(dirname "$0")/.."
export SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_PUBLISHABLE_KEY=e2e-key SITE_URL=http://localhost:3100
case "${1:-}" in
  mulai)
    service postgresql start >/dev/null 2>&1 || true
    for i in $(seq 1 20); do pg_isready -q && break; sleep 1; done
    bash e2e/setup.sh > /tmp/cepat-setup.log 2>&1
    node e2e/fake-supabase.mjs > /tmp/cepat-fake.log 2>&1 & echo $! > /tmp/cepat-fake.pid
    (cd apps/web && npx next dev -p 3100 > /tmp/cepat-next.log 2>&1 & echo $! > /tmp/cepat-next.pid)
    for i in $(seq 1 60); do curl -sf -o /dev/null http://localhost:3100/ && break; sleep 1; done
    echo "siap di http://localhost:3100 (next dev, ubah kode lalu muat ulang)";;
  lihat)
    NODE_PATH="$(npm root -g)" OUT=/tmp/audit ROLES="${2:-kepala_gudang}" node e2e/audit-tampilan.cjs;;
  henti)
    kill "$(cat /tmp/cepat-fake.pid 2>/dev/null)" "$(cat /tmp/cepat-next.pid 2>/dev/null)" 2>/dev/null || true; pkill -f "next dev" 2>/dev/null || true; echo berhenti;;
  *) echo "pakai: mulai | lihat <peran,peran> | henti"; exit 1;;
esac

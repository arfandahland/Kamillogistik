# src/services

Lapisan layanan: satu-satunya pintu dari UI ke backend. Pemilik: Claude Code.
Tiap berkas membungkus RPC Supabase dan mengembalikan `ServiceResult<T>` (lihat `src/types/logistics.ts`).

- `manifestService.ts`: daftar dan rincian manifest (sudah ada).
- `trackingService.ts`, `financeService.ts`: ditambahkan saat UI-nya siap disambungkan.

Aturan: UI memanggil `await daftarManifest(...)`, tidak memanggil `staffRpc` atau Supabase langsung.

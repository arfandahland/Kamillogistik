/**
 * Kontrak data logistik antara Frontend (komponen UI) dan Backend (RPC Supabase).
 * Pemilik: Claude Code. Frontend hanya MEMBACA tipe di sini; jangan mengubah bentuknya dari sisi UI.
 * Bentuk data mengikuti hasil RPC sebenarnya (db/migrations/*.sql), bukan karangan.
 */
import type { RouteService, ShipmentStatus, TrackEvent } from "@kamil/core";

export type { ShipmentStatus };

/** Hasil layanan: sukses membawa data, gagal membawa pesan yang boleh ditampilkan ke pengguna. */
export type ServiceResult<T> = { ok: true; data: T } | { ok: false; error: string };

export type ModaKirim = "LAUT" | "DARAT" | "UDARA";
export type StatusManifest = "OPEN" | "SEALED" | "IN_TRANSIT" | "ARRIVED" | "UNLOADED";

export type KotaCabang = { code: string; city: string; name: string };

/** Satu baris di daftar manifest (RPC `manifest_list`). */
export type ManifestRingkas = {
  id: string;
  code: string;
  status: StatusManifest;
  mode: ModaKirim;
  origin: string;
  dest: string;
  carrier: string | null;
  container: string | null;
  eta: string | null;
  createdAt: string;
  resi: number;
  items: number;
  pendingToMe: boolean;
  iAmHolder: boolean;
  openCase: boolean;
};

export type BarangManifest = { barcode: string; kg: number; scanned: boolean };
export type ResiManifest = { id: string; resiNo: string; status: ShipmentStatus; receiver: string; items: BarangManifest[] | null };
export type KasusSelisih = { id: string; expected: number; found: number; status: "OPEN" | "RESOLVED"; note: string | null };

/** Rincian satu manifest (RPC `manifest_get`). */
export type ShipmentManifest = {
  id: string;
  code: string;
  status: StatusManifest;
  mode: ModaKirim;
  seal: string | null;
  container: string | null;
  carrier: string | null;
  departureAt: string | null;
  eta: string | null;
  note: string | null;
  createdAt: string;
  sealedAt: string | null;
  departedAt: string | null;
  arrivedAt: string | null;
  unloadedAt: string | null;
  origin: KotaCabang;
  dest: KotaCabang;
  holder: string | null;
  iAmHolder: boolean;
  pendingTo: string | null;
  pendingToMe: boolean;
  shipments: ResiManifest[];
  totals: { resi: number; items: number; scanned: number; kg: number };
  cases: KasusSelisih[];
};

/** Catatan perjalanan satu resi. Data internal (id petugas, koordinat) tidak pernah dikirim ke tampilan publik. */
export type TrackingLog = TrackEvent;

/** Satu baris buku besar (tabel `ledger_entries`): salah satu dari debit atau kredit bernilai nol. */
export type BranchLedger = {
  id: string;
  account: string;
  debit: number;
  credit: number;
  refType: string;
  refId: string;
  createdAt: string;
};

/** Tarif satu rute dan layanan. Memakai bentuk tarif yang sama dengan kalkulator ongkir. */
export type TariffRate = RouteService;

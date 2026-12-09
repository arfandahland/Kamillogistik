"use client";
import { useEffect } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Notifikasi instan lintas peran lewat Supabase Realtime.
 * Catatan: tabel `notifications` yang ada adalah antrean WhatsApp (bukan notifikasi dalam aplikasi),
 * jadi tabel/filter dipilih pemanggil. Tabel notifikasi dalam aplikasi menyusul bersama logika bisnisnya.
 * Sesi aplikasi memakai cookie httpOnly, jadi klien peramban dibuat pemanggil (mis. token jangka pendek dari server);
 * tanpa klien, hook tidak melakukan apa-apa.
 * Kejadian yang dituju: Bypass PIC -> Kasir, Barang tertinggal -> Manajer Operasional asal, Tempo habis -> Finance.
 */
export type OpsiRealtime = { table: string; filter?: string; schema?: string };
export function useRealtimeNotif<T = Record<string, unknown>>(client: SupabaseClient | null, kunci: string | null, opsi: OpsiRealtime, onBaru: (baris: T) => void) {
  const { table, filter, schema = "public" } = opsi;
  useEffect(() => {
    if (!client || !kunci) return;
    const ch = client.channel(`rt:${table}:${kunci}`)
      .on("postgres_changes", { event: "INSERT", schema, table, ...(filter ? { filter } : {}) }, (p) => onBaru(p.new as T))
      .subscribe();
    return () => { client.removeChannel(ch); };
  }, [client, kunci, table, filter, schema, onBaru]);
}

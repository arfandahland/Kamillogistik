import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";

/**
 * Dipakai aplikasi Android Driver (sesi dari cookie login yang sama dengan tampilan web).
 * Jawaban: { aktif } = ada tugas berjalan. 401 = belum masuk, 403 = bukan Driver.
 */
export async function POST(req: Request) {
  // Header khusus: halaman dari situs lain tidak bisa mengirimnya tanpa izin lintas situs.
  if (req.headers.get("x-kamil-app") !== "driver") return Response.json({ error: "Ditolak" }, { status: 400 });
  const b = (await req.json().catch(() => null)) as { lat?: unknown; lng?: unknown; akurasi?: unknown } | null;
  const lat = Number(b?.lat), lng = Number(b?.lng), akurasi = Number(b?.akurasi);
  if (!b || !Number.isFinite(lat) || !Number.isFinite(lng)) return Response.json({ error: "Lokasi tidak valid" }, { status: 400 });
  const sb = await supabaseServer();
  const { data: auth, error: gagal } = await sb.auth.getClaims();
  // Gangguan jaringan bukan "belum masuk": aplikasi Android menghentikan pelacakan bila menerima 401.
  if (gagal && isAuthRetryableFetchError(gagal)) return Response.json({ error: "Coba lagi" }, { status: 503 });
  if (!auth?.claims) return Response.json({ error: "Belum masuk" }, { status: 401 });
  const { data, error } = await sb.rpc("driver_lapor_lokasi", { p_lat: lat, p_lng: lng, p_akurasi: Number.isFinite(akurasi) ? Math.round(akurasi) : null });
  if (error) return Response.json({ error: "Ditolak" }, { status: error.code === "42501" ? 403 : 500 });
  return Response.json({ aktif: !!data });
}

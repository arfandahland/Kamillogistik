import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { staffRpc } from "@/lib/supabase/server";
import { qrSvg } from "@/lib/barcode";
import { abs } from "@/lib/site";
import BackLink from "@/components/BackLink";
import Icon from "@/components/Icon";
import PrintButton from "@/components/PrintButton";
import SubmitButton from "@/components/SubmitButton";
import { gantiQr } from "./actions";

export const metadata: Metadata = { title: "QR Absensi" };
export const dynamic = "force-dynamic";
type Cabang = { id: string; kode: string; nama: string; kota: string | null; adaQr: boolean; karyawan: number };

/** QR absensi dibuat dari pusat dan KHUSUS per cabang/kantor. Karyawan scan QR cabangnya, lalu selfie. */
export default async function QrAbsen({ searchParams }: { searchParams: Promise<{ c?: string; ok?: string; e?: string }> }) {
  const me = await requireRole(["FINANCE", "HRD", "OWNER", "SUPER_ADMIN"]);
  const sp = await searchParams;
  const daftar = await staffRpc<Cabang[]>("hr_qr_cabang_list");
  const cabang = daftar.data ?? [];
  const pilih = cabang.find((x) => x.id === sp.c);
  const r = pilih ? await staffRpc<{ token: string; dibuat: string; cabang: string }>("hr_qr_get", { p_branch: pilih.id }) : null;
  const url = r?.data ? abs(`/absen/${r.data.token}`) : "";
  const dibuat = r?.data ? new Date(r.data.dibuat).toLocaleDateString("id-ID", { timeZone: "Asia/Makassar", day: "numeric", month: "long", year: "numeric" }) : "";
  const bisaGanti = me.role !== "OWNER";
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>QR absensi per cabang</h1>
      <p className="muted" style={{ marginTop: -6 }}>QR dibuat dari pusat dan khusus per cabang atau kantor. Cetak QR tiap cabang, pasang di kantornya. Karyawan scan QR, isi kode pegawai dan PIN, lalu selfie langsung dari kamera.</p>
      {sp.ok && <div className="ok" role="status">{sp.ok}</div>}{sp.e && <div className="err" role="alert">{sp.e}</div>}{daftar.error && <div className="err">{daftar.error}</div>}
      <div className="arus-baris" role="group" aria-label="Pilih cabang">
        {cabang.map((x) => (
          <Link key={x.id} href={`/app/absen/qr?c=${x.id}`} className={`arus-cap ${pilih?.id === x.id ? "on" : ""}`} aria-pressed={pilih?.id === x.id}>
            <Icon name="pin" size={14} /><span>{x.nama}</span><b>{x.karyawan}</b>
          </Link>
        ))}
      </div>
      {!pilih && <div className="card kosong-kartu"><span className="kosong-ik"><Icon name="qr" size={28} /></span><b>Pilih cabang</b><p className="muted" style={{ margin: "4px 0 0" }}>Pilih cabang di atas untuk melihat dan mencetak QR absensinya. Angka di tombol = karyawan aktif cabang itu.</p></div>}
      {pilih && r?.error && <div className="err" role="alert">{r.error}</div>}
      {pilih && r?.data && (
        <>
          <section className="docprint abs-qr" aria-label={`Poster QR absensi ${r.data.cabang}`}>
            <h2 style={{ textAlign: "center", margin: "0 0 4px" }}>ABSEN KARYAWAN</h2>
            <p style={{ textAlign: "center", margin: "0 0 4px", fontSize: 18, fontWeight: 800 }}>{r.data.cabang}</p>
            <p style={{ textAlign: "center", margin: "0 0 14px", fontSize: 15 }}>Kamil Logistik Express</p>
            <div className="abs-qr-kotak" dangerouslySetInnerHTML={{ __html: qrSvg(url) }} />
            <ol className="abs-langkah">
              <li>Scan QR ini dengan kamera HP.</li>
              <li>Ketik <b>kode pegawai</b> dan <b>PIN</b> Anda.</li>
              <li>Ambil <b>selfie</b> langsung dengan kamera, lalu ketuk <b>Absen sekarang</b>.</li>
            </ol>
            <p style={{ textAlign: "center", fontSize: 12, margin: "12px 0 0", wordBreak: "break-all" }}>{url}</p>
          </section>
          <div className="row" style={{ gap: 10, flexWrap: "wrap" }}>
            <PrintButton label="Cetak QR cabang ini" />
          </div>
          <p className="hint" style={{ margin: 0 }}>QR {r.data.cabang} dibuat {dibuat}. Berlaku sampai diganti. QR cabang lain tidak ikut berubah. Lupa PIN diurus HRD; PIN tidak ada di QR.</p>
          {bisaGanti && (
            <details className="card admnew"><summary>Ganti QR cabang ini (bila bocor)</summary>
              <form action={gantiQr} className="stack"><input type="hidden" name="cabang" value={pilih.id} />
                <p className="hint" style={{ margin: 0 }}>QR lama {r.data.cabang} langsung tidak berlaku. Cetak dan pasang QR baru di kantor itu.</p>
                <SubmitButton className="btn ghost" steps={["Membuat QR baru…"]}>Buat QR baru dan cabut yang lama</SubmitButton></form>
            </details>
          )}
        </>
      )}
    </main>
  );
}

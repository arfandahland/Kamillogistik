import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import { getMe } from "@/lib/supabase/server";
import { ambilTugas } from "@/lib/tugasSaya";
import BagikanLokasi from "@/components/BagikanLokasi";

export const metadata: Metadata = { title: "Tugas Saya" };

export default async function TugasSaya() {
  const me = (await getMe()).data;
  if (!me) redirect("/masuk");
  const t = await ambilTugas(me.role);
  return (
    <main className="wrap narrow stack" style={{ paddingTop: 8 }}>
      <BackLink />
      <h1>Tugas saya</h1>
      {(me.role === "DRIVER" || me.role === "CONTAINER_DRIVER") && <BagikanLokasi />}
      <p className="muted" style={{ marginTop: -6 }}>Yang sedang menunggu Anda. Angka dihitung langsung dari antrean, jadi selalu sama dengan isi halamannya.</p>
      {t.length === 0 ? (
        <div className="card" style={{ textAlign: "center" }}><b>Semua beres</b><p className="muted" style={{ margin: "4px 0 0" }}>Tidak ada yang menunggu Anda sekarang.</p></div>
      ) : (
        <div className="stagger">
          {t.map((x) => (
            <Link key={x.teks} href={x.href} className={`card resi lift ${x.mendesak ? "flag" : ""}`}>
              <span className="ic"><Icon name={x.ikon} size={24} /></span>
              <span className="meta"><span className="toprow"><b className="no">{x.n}</b></span><small>{x.teks}</small></span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

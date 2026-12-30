import Link from "next/link";
import Icon from "@/components/Icon";
import Calculator from "@/components/Calculator";
import { ruteKalkulator } from "@/lib/ruteKalkulator";
import JsonLd from "@/components/JsonLd";
import { JenisMuatan, RutePrioritas } from "@/components/RuteUnggulanBagian";
import { breadcrumbLd, faqLd, organizationLd, orgId } from "@/lib/seo";
import { abs } from "@/lib/site";
import { waLink } from "@/lib/brand";
import type { RuteUnggulan } from "@/lib/ruteUnggulan";

/** Halaman rute prioritas yang tarifnya belum diisi di aplikasi: tanpa angka, tarif lewat WhatsApp. */
export default async function RuteTanpaTarif({ r }: { r: RuteUnggulan }) {
  // Angka tidak ditulis di halaman (keputusan: harga publik hanya estimasi di kalkulator), jadi kalkulatornya yang dipasang.
  const hitung = (await ruteKalkulator()).filter((x) => x.origin.city === r.asal && x.dest.city === r.tujuan);
  const wa = waLink(`Halo Kamil Logistik, saya mau kirim barang ${r.asal} ke ${r.tujuan}. Mohon info tarif dan jadwal.`);
  const faq = [{ q: `Berapa tarif kirim barang ${r.asal} ke ${r.tujuan}?`, a: "Perkiraan biaya bisa dihitung di kalkulator pada halaman ini. Harga pasti mengikuti jenis, berat, dan ukuran barang; konfirmasi lewat WhatsApp." }, ...r.faq];
  return (
    <main className="wrap section stack">
      <JsonLd data={[organizationLd(), faqLd(faq), breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Ekspedisi", path: "/ekspedisi" }, { name: `${r.asal} ke ${r.tujuan}`, path: `/${r.slug}` }]),
        { "@context": "https://schema.org", "@type": "Service", serviceType: "Jasa ekspedisi dan pengiriman barang", name: `Ekspedisi ${r.asal} ke ${r.tujuan}`, description: r.desk, url: abs(`/${r.slug}`), provider: { "@id": orgId }, areaServed: [{ "@type": "City", name: r.asal }, { "@type": "City", name: r.tujuan }] }]} />
      <nav aria-label="Jejak halaman" className="crumbs"><Link href="/">Beranda</Link> › <Link href="/ekspedisi">Ekspedisi</Link> › <span>{r.asal} ke {r.tujuan}</span></nav>
      <header className="card routehead">
        <h1>{r.h1}</h1>
        <p>{r.intro}</p>
        <div className="herocta">
          <a className="btn shine" href={wa}><Icon name="chat" size={20} /> Tanya tarif lewat WhatsApp</a>
          <Link href="/ongkir" className="btn ghost"><Icon name="calc" size={22} /> Hitung ongkir rute lain</Link>
        </div>
      </header>
      <section className="card" aria-labelledby="tarif">
        <h2 id="tarif">Tarif dan jadwal {r.asal} ke {r.tujuan}</h2>
        <p className="muted">{hitung.length ? "Isi berat barang untuk melihat perkiraan biaya. Harga pasti dan jadwal keberangkatan kami konfirmasi lewat WhatsApp." : "Sebutkan jenis barang, perkiraan berat atau ukuran, dan alamat tujuan; tim kami membalas dengan penawaran dan jadwal keberangkatan."}</p>
        {hitung.length > 0 && <Calculator routes={hitung} initialOrigin={hitung[0].origin.code} initialDest={hitung[0].dest.code} />}
        <a className="btn ghost" href={wa}>Minta penawaran lewat WhatsApp</a>
      </section>
      <JenisMuatan r={r} />
      <section aria-labelledby="faq">
        <h2 id="faq" className="sech">Pertanyaan tentang pengiriman {r.asal} ke {r.tujuan}</h2>
        <div className="faq">{faq.map((x) => <details key={x.q} className="card"><summary>{x.q}</summary><p className="muted">{x.a}</p></details>)}</div>
      </section>
      <RutePrioritas kecuali={r.slug} />
    </main>
  );
}

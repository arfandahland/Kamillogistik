import type { Posisi } from "@kamil/core";
import { BRAND } from "./brand";
import { SITE_URL } from "./site";

/** Tanggal pertama lowongan dipasang di situs (tidak digeser supaya jujur). */
const DIPASANG = "2026-11-19";
/** Lowongan dianggap berlaku sampai sekian hari ke depan; dihitung ulang tiap halaman dibuat, jadi lowongan yang masih terbuka tidak pernah kedaluwarsa di mata Google. */
const HARI_BERLAKU = 60;

/**
 * Data terstruktur JobPosting satu posisi. Hanya dipasang untuk posisi yang MASIH DIBUKA: lowongan ditutup dilaporkan Google sebagai tidak valid.
 * Gaji (baseSalary) sengaja tidak diisi karena belum ada angka resmi; isi hanya bila angkanya nyata.
 */
export function lowonganLd(p: Posisi) {
  const sampai = new Date(Date.now() + HARI_BERLAKU * 86_400_000).toISOString().slice(0, 10);
  return {
    "@context": "https://schema.org", "@type": "JobPosting", title: p.judul, description: `<p>${p.ringkas}</p><p>Syarat:</p><ul>${p.syarat.map((s) => `<li>${s}</li>`).join("")}</ul><p>Lamar langsung dari HP lewat formulir di halaman ini. Kami tidak pernah meminta biaya apa pun dalam proses rekrutmen.</p>`,
    identifier: { "@type": "PropertyValue", name: "Kamil Logistik Express", value: p.slug },
    datePosted: DIPASANG, validThrough: sampai, employmentType: "FULL_TIME", directApply: true, url: `${SITE_URL}/karir/${p.slug}`,
    hiringOrganization: { "@type": "Organization", name: "Kamil Logistik Express", sameAs: SITE_URL, logo: `${SITE_URL}/logo-square.png` },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", streetAddress: BRAND.alamat.jalan, addressLocality: BRAND.alamat.kota, addressRegion: BRAND.alamat.provinsi, postalCode: BRAND.alamat.pos, addressCountry: "ID" } },
  };
}

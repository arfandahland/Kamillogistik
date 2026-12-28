"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Perapi tampilan, tanpa mengubah isi atau fungsi halaman:
 * - tabel diberi label kolom di tiap sel supaya di HP bisa tampil sebagai kartu ringkas (tanpa geser samping);
 * - sel dan teks yang isinya angka murni (nomor, berat, jumlah, rupiah, jam) ditandai agar rata dan berhuruf monospace.
 * Hanya menambah class dan atribut data-label; tidak ada teks atau elemen yang dihapus.
 */
const ANGKA = /^(?:Rp\.?\s?)?-?[\d][\d.,:\s/-]*(?:\s?(?:kg|m3|m³|koli|pcs|unit|%|hari|jam))?$/i;
const LEWATI = ".printonly, .inv-lines, .contoh, .dtable, .docprint, [data-noresp]";

/**
 * Halaman yang dikirim bertahap (loading.tsx) bisa belum di-hidrasi React saat efek ini jalan. Menyisipkan atau mengubah
 * elemen pada saat itu memicu galat #418. <main> baru mendapat penanda React setelah seluruh isinya selesai dicocokkan.
 */
const terhidrasi = (el: Element | null) => !!el && Object.keys(el).some((k) => k.startsWith("__reactFiber$"));
const siap = (el: Element) => terhidrasi(el.closest("main, .tkartu-akar"));

/** Deretan chip saringan (4 atau lebih) diganti dropdown yang rapi; chip aslinya disembunyikan dan tetap jadi sumber pilihan. */
function jadikanDropdown(akar: ParentNode, ke: (href: string) => void) {
  akar.querySelectorAll<HTMLElement>(".saring-dd.auto").forEach((l) => { const n = l.nextElementSibling as HTMLElement | null; if (!n || n.dataset.puiDd !== "1") l.remove(); });
  akar.querySelectorAll<HTMLElement>("main .chips, main .fchips").forEach((row) => {
    if (!siap(row) || row.closest("[data-noresp], .printonly")) return;
    const chips = Array.from(row.querySelectorAll<HTMLAnchorElement>(":scope > a.chip, :scope > a.chip-link"));
    if (row.dataset.puiDd !== "1") {
      if (chips.length < 4 || chips.length !== row.children.length) return;
      row.dataset.puiDd = "1"; row.hidden = true;
      const lab = document.createElement("label"); lab.className = "saring-dd auto";
      const sp = document.createElement("span"); sp.textContent = row.getAttribute("aria-label") || "Saring";
      const sel = document.createElement("select"); sel.setAttribute("aria-label", sp.textContent);
      sel.addEventListener("change", () => { if (sel.value) ke(sel.value); });
      lab.append(sp, sel); row.before(lab);
    }
    const sel = (row.previousElementSibling as HTMLElement | null)?.querySelector("select");
    if (!sel) return;
    const sig = chips.map((c) => `${c.getAttribute("href")}|${c.textContent}|${c.classList.contains("on")}`).join("~");
    if (sel.dataset.sig === sig) return;
    sel.dataset.sig = sig;
    sel.replaceChildren(...chips.map((c) => {
      const n = c.querySelector<HTMLElement>(".chipn, b, .dp-n")?.textContent?.trim();
      const t = Array.from(c.childNodes).filter((x) => x.nodeType === 3).map((x) => x.textContent).join("").trim() || c.textContent?.trim() || "";
      const o = document.createElement("option"); o.value = c.getAttribute("href") ?? ""; o.textContent = n ? `${t} (${n})` : t; o.selected = c.classList.contains("on"); return o;
    }));
  });
}

function rapikan(akar: ParentNode) {
  akar.querySelectorAll<HTMLTableElement>("main table, .tkartu-akar table").forEach((t) => {
    if (t.dataset.pui === "1" || !siap(t) || t.closest(LEWATI)) return;
    const kepala = Array.from(t.querySelectorAll<HTMLTableCellElement>("thead th"));
    if (kepala.length < 2) return;
    t.dataset.pui = "1"; t.classList.add("tkartu");
    t.querySelectorAll<HTMLTableRowElement>("tbody tr").forEach((tr) => {
      Array.from(tr.children).forEach((td, i) => { const l = kepala[i]?.textContent?.trim(); if (l && !td.getAttribute("data-label")) td.setAttribute("data-label", l); });
    });
  });
  akar.querySelectorAll<HTMLElement>("main td, main dd, main b, main small, main th").forEach((el) => {
    if (el.dataset.num || el.children.length > 0 || !siap(el)) return;
    const s = el.textContent?.trim() ?? "";
    if (s.length > 0 && s.length <= 24 && /\d/.test(s) && ANGKA.test(s)) { el.dataset.num = "1"; el.classList.add("num"); }
    else el.dataset.num = "0";
  });
}

export default function PolesUI() {
  const path = usePathname();
  const router = useRouter();
  useEffect(() => {
    // Dikerjakan saat peramban senggang dan hanya di dalam <main>, supaya klik dan gulir di HP tidak tersendat.
    const senggang = (f: () => void) => ("requestIdleCallback" in window ? (window as any).requestIdleCallback(f, { timeout: 600 }) : setTimeout(f, 200));
    let t: ReturnType<typeof setTimeout> | undefined;
    let batal = false;
    const jalan = () => {
      if (batal) return;
      rapikan(document); jadikanDropdown(document, (h) => router.push(h));
      // Hidrasi tidak mengubah DOM, jadi pengamat tidak terpicu: coba lagi sampai semua <main> yang tampil siap.
      if (Array.from(document.querySelectorAll("main")).some((m) => m.offsetParent !== null && !terhidrasi(m))) jadwal(200);
    };
    const jadwal = (ms: number) => { clearTimeout(t); t = setTimeout(() => senggang(jalan), ms); };
    senggang(jalan);
    const mo = new MutationObserver(() => jadwal(350));
    // Bukan <main>: kerangka loading.tsx punya <main> sendiri yang diganti saat isi halaman tiba.
    mo.observe(document.querySelector(".appmain") ?? document.body, { childList: true, subtree: true });
    return () => { batal = true; clearTimeout(t); mo.disconnect(); };
  }, [path, router]);
  return null;
}

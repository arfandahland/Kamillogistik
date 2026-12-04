"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Perapi tampilan, tanpa mengubah isi atau fungsi halaman:
 * - tabel diberi label kolom di tiap sel supaya di HP bisa tampil sebagai kartu ringkas (tanpa geser samping);
 * - sel dan teks yang isinya angka murni (nomor, berat, jumlah, rupiah, jam) ditandai agar rata dan berhuruf monospace.
 * Hanya menambah class dan atribut data-label; tidak ada teks atau elemen yang dihapus.
 */
const ANGKA = /^(?:Rp\.?\s?)?-?[\d][\d.,:\s/-]*(?:\s?(?:kg|m3|m³|koli|pcs|unit|%|hari|jam))?$/i;
const LEWATI = ".printonly, .inv-lines, .contoh, .dtable, [data-noresp]";

function rapikan(akar: ParentNode) {
  akar.querySelectorAll<HTMLTableElement>("main table, .tkartu-akar table").forEach((t) => {
    if (t.dataset.pui === "1" || t.closest(LEWATI)) return;
    const kepala = Array.from(t.querySelectorAll<HTMLTableCellElement>("thead th"));
    if (kepala.length < 2) return;
    t.dataset.pui = "1"; t.classList.add("tkartu");
    t.querySelectorAll<HTMLTableRowElement>("tbody tr").forEach((tr) => {
      Array.from(tr.children).forEach((td, i) => { const l = kepala[i]?.textContent?.trim(); if (l && !td.getAttribute("data-label")) td.setAttribute("data-label", l); });
    });
  });
  akar.querySelectorAll<HTMLElement>("main td, main dd, main b, main small, main th").forEach((el) => {
    if (el.dataset.num || el.children.length > 0) return;
    const s = el.textContent?.trim() ?? "";
    if (s.length > 0 && s.length <= 24 && /\d/.test(s) && ANGKA.test(s)) { el.dataset.num = "1"; el.classList.add("num"); }
    else el.dataset.num = "0";
  });
}

export default function PolesUI() {
  const path = usePathname();
  useEffect(() => {
    rapikan(document);
    let t: ReturnType<typeof setTimeout> | undefined;
    const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => rapikan(document), 140); });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { clearTimeout(t); mo.disconnect(); };
  }, [path]);
  return null;
}

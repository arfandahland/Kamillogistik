/** Stempel basah SVG (miring -12°, bingkai ganda). LUNAS hijau tua, BELUM LUNAS merah. Animasi "cap" saat tampil; diam saat cetak atau bila gerak dikurangi. */
export default function StempelBayar({ lunas, tanggal, metode }: { lunas: boolean; tanggal?: string | null; metode?: string }) {
  const warna = lunas ? "#0f766e" : "#dc2626";
  const teks = lunas ? "LUNAS" : "BELUM LUNAS";
  return (
    <svg className={`sth-stempel ${lunas ? "lunas" : "belum"}`} viewBox="-20 -14 280 148" role="img" aria-label={`Stempel ${teks}${metode ? ` via ${metode}` : ""}${tanggal ? `, ${tanggal}` : ""}`}>
      <g transform="rotate(-12 120 60)" fill="none" stroke={warna} strokeLinejoin="round">
        <rect x="8" y="10" width="224" height="100" rx="12" strokeWidth="5" />
        <rect x="16" y="18" width="208" height="84" rx="8" strokeWidth="1.8" />
        <text x="120" y={tanggal || metode ? 62 : 70} textAnchor="middle" fontSize={lunas ? 44 : 30} fontWeight="900" fill={warna} stroke="none" fontFamily="Arial Black, Arial, sans-serif" letterSpacing="2" textLength={lunas ? 150 : 184} lengthAdjust="spacingAndGlyphs">{teks}</text>
        {metode && <text x="120" y="82" textAnchor="middle" fontSize="12" fontWeight="700" fill={warna} stroke="none" fontFamily="Arial, sans-serif" letterSpacing="1">{metode}</text>}
        {tanggal && <text x="120" y="96" textAnchor="middle" fontSize="11" fontWeight="600" fill={warna} stroke="none" fontFamily="Arial, sans-serif">{tanggal}</text>}
      </g>
    </svg>
  );
}

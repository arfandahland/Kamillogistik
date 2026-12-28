/** Kerangka halaman saat data dimuat: kartu angka dan baris daftar berkilau pelan. */
export default function Loading() {
  return (
    <main className="wrap stack" aria-busy="true" aria-label="Memuat">
      <p className="muat-teks" role="status">Memuat data…</p>
      <div className="stats"><div className="skel" style={{ height: 96 }} /><div className="skel" style={{ height: 96 }} /></div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="skel-baris" aria-hidden="true">
          <span className="skel skel-ic" />
          <span className="skel-teks"><i className="skel" /><i className="skel" /><i className="skel" /></span>
        </div>
      ))}
    </main>
  );
}

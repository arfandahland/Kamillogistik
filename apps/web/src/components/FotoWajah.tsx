/** Foto profil menutupi inisial di dalam lingkaran avatar. */
export default function FotoWajah({ id }: { id?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return id ? <img src={`/app/foto/${id}`} alt="" className="fotowajah" /> : null;
}

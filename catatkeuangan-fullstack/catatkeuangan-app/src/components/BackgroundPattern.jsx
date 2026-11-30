// Latar bermotif (titik + lingkaran) dipakai di semua halaman agar tidak kosong.
export default function BackgroundPattern() {
  return (
    <div
      aria-hidden="true"
      className="lavender-dots pointer-events-none absolute inset-0 overflow-hidden"
    >
      <span className="absolute -right-52 top-8 h-[520px] w-[520px] rounded-full border border-[#D5C9F7]" />
      <span className="absolute -right-28 top-32 h-[340px] w-[340px] rounded-full border border-[#D5C9F7]" />
      <span className="absolute -right-5 top-52 h-40 w-40 rounded-full bg-teal-soft" />
      <span className="absolute -left-56 top-[620px] h-[480px] w-[480px] rounded-full border border-[#CDEAF2]" />
      <span className="absolute -left-28 top-[720px] h-72 w-72 rounded-full bg-soft" />
    </div>
  );
}

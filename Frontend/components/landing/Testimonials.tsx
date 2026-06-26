const testimonials = [
  {
    name: "Ayu Rahmawati",
    role: "Mahasiswa S1, Bandung",
    avatar: "A",
    avatarBg: "bg-pink-100 text-pink-600",
    rating: 5,
    text: "Dulu sering nggak sadar udah habis berapa tiap bulan. Sekarang tinggal foto struk habis belanja, semua langsung tercatat. Fitur AI Insight-nya juga ngebantu banget buat tahu kebiasaan belanja yang perlu diperbaiki.",
    tag: "Mahasiswa",
    tagColor: "bg-pink-50 text-pink-600",
  },
  {
    name: "Rizky Firmansyah",
    role: "Fresh Graduate, Jakarta",
    avatar: "R",
    avatarBg: "bg-blue-100 text-blue-600",
    rating: 5,
    text: "Sebagai anak kos baru kerja, NotePay beneran ngebantu ngatur gaji pertama. Scan struk Indomaret 5 detik langsung masuk kategori otomatis. Nggak perlu lagi nulis di notes atau spreadsheet.",
    tag: "Fresh Graduate",
    tagColor: "bg-blue-50 text-blue-600",
  },
  {
    name: "Sinta Dewi",
    role: "Freelancer Desainer, Yogyakarta",
    avatar: "S",
    avatarBg: "bg-violet-100 text-violet-600",
    rating: 5,
    text: "Pendapatan saya nggak tentu tiap bulan, jadi susah ngatur budget. Fitur Pendapatan + Budget Recommendations di NotePay akhirnya bikin saya bisa lihat pola pengeluaran dengan jelas. Chatbot AI-nya juga kasih saran yang masuk akal.",
    tag: "Freelancer",
    tagColor: "bg-violet-50 text-violet-600",
  },
  {
    name: "Dimas Prasetyo",
    role: "Karyawan Swasta, Surabaya",
    avatar: "D",
    avatarBg: "bg-emerald-100 text-emerald-600",
    rating: 5,
    text: "OCR-nya akurat banget buat struk minimarket. Pernah coba aplikasi lain tapi sering salah baca angka total. NotePay pakai model sendiri jadi lebih cepat dan hasilnya lebih presisi. Highly recommended!",
    tag: "Karyawan",
    tagColor: "bg-emerald-50 text-emerald-600",
  },
  {
    name: "Nadia Putri",
    role: "Content Creator, Bali",
    avatar: "N",
    avatarBg: "bg-amber-100 text-amber-600",
    rating: 5,
    text: "Sering belanja props buat konten dan susah nge-track pengeluaran bisnis vs personal. Sekarang semua struk langsung tersimpan rapi per kategori. Laporan bulanannya juga keren, bisa langsung screenshot buat evaluasi.",
    tag: "Content Creator",
    tagColor: "bg-amber-50 text-amber-600",
  },
  {
    name: "Fajar Nugroho",
    role: "Pelajar SMA, Medan",
    avatar: "F",
    avatarBg: "bg-rose-100 text-rose-600",
    rating: 5,
    text: "Uang jajan sering habis sebelum akhir bulan tapi nggak tau kemana. Pakai NotePay baru sadar ternyata paling banyak ke jajan bareng teman. Sekarang lebih bisa kontrol dan malah bisa nabung tiap bulan.",
    tag: "Pelajar",
    tagColor: "bg-rose-50 text-rose-600",
  },
];

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="text-amber-400 text-sm">★</span>
      ))}
    </div>
  );
}

export default function Testimonials() {
  return (
    <section id="testimoni" className="py-14 sm:py-20 px-5 bg-slate-50/50">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10 sm:mb-14">
          <span className="text-xs font-semibold text-emerald-600 uppercase tracking-widest">
            Testimoni
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mt-2 mb-3">
            Apa Kata Mereka?
          </h2>
          <p className="text-slate-500 max-w-lg mx-auto text-sm sm:text-base leading-relaxed">
            Ribuan Gen Z Indonesia sudah mulai mencatat keuangan mereka lebih cerdas bersama NotePay.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="bg-white rounded-2xl border border-slate-100 p-5 sm:p-6 flex flex-col gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              {/* Rating */}
              <StarRating count={t.rating} />

              {/* Text */}
              <p className="text-sm text-slate-600 leading-relaxed flex-1">
                &ldquo;{t.text}&rdquo;
              </p>

              {/* Author */}
              <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-50">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full ${t.avatarBg} flex items-center justify-center font-bold text-sm shrink-0`}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{t.name}</p>
                    <p className="text-xs text-slate-400">{t.role}</p>
                  </div>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-1 rounded-full shrink-0 ${t.tagColor}`}>
                  {t.tag}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom social proof */}
        <div className="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-8 text-center">
          {[
            { value: "10.000+", label: "Struk di-scan" },
            { value: "4.9 / 5", label: "Rating pengguna" },
            { value: "2.000+", label: "Pengguna aktif" },
          ].map((item) => (
            <div key={item.label} className="flex flex-col items-center">
              <p className="text-xl sm:text-2xl font-bold text-slate-900">{item.value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

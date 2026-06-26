import { ScanLine, BarChart3, MessageCircle, ShieldCheck, Zap, Receipt } from "lucide-react";

const features = [
  {
    icon: ScanLine,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    tag: "Fitur Utama",
    tagColor: "bg-emerald-50 text-emerald-700",
    title: "OCR Struk Otomatis",
    description:
      "Foto struk belanja fisik, AI kami ekstrak nama toko, item belanja, tanggal, dan total — tanpa ketik manual. Model CRNN + YOLO dilatih khusus untuk struk Indonesia.",
    highlights: ["Deteksi teks miring & buram", "Thermal receipt support", "Akurasi > 90%"],
  },
  {
    icon: BarChart3,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    tag: "Analitik",
    tagColor: "bg-blue-50 text-blue-700",
    title: "Dashboard Pengeluaran",
    description:
      "Visualisasi pengeluaran per kategori, tren bulanan, dan progres budget dalam satu halaman. Tahu langsung ke mana uangmu pergi.",
    highlights: ["Grafik interaktif", "Kategori otomatis", "Budget tracker"],
  },
  {
    icon: MessageCircle,
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
    tag: "AI Chatbot",
    tagColor: "bg-purple-50 text-purple-700",
    title: "Saran Keuangan Pribadi",
    description:
      "Chatbot berbasis Gemini AI memberikan saran finansial berdasarkan pola belanja aktualmu. Bukan nasihat generik, tapi insight dari data kamu sendiri.",
    highlights: ["Analisis pola belanja", "Tips hemat personal", "Literasi keuangan Gen Z"],
  },
  {
    icon: Receipt,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    tag: "Riwayat",
    tagColor: "bg-amber-50 text-amber-700",
    title: "Riwayat Transaksi Lengkap",
    description:
      "Semua hasil scan tersimpan rapi. Cari, filter, dan ekspor transaksi berdasarkan tanggal, toko, atau kategori kapan saja.",
    highlights: ["Search & filter cepat", "Export data", "Konfirmasi akurasi manual"],
  },
  {
    icon: ShieldCheck,
    iconBg: "bg-slate-50",
    iconColor: "text-slate-600",
    tag: "Privasi",
    tagColor: "bg-slate-100 text-slate-600",
    title: "Data Kamu, Milik Kamu",
    description:
      "Model OCR berjalan di server kami sendiri — strukmu tidak dikirim ke layanan pihak ketiga. Autentikasi aman via Supabase Auth.",
    highlights: ["Tanpa API OCR eksternal", "Enkripsi data", "Auth aman"],
  },
  {
    icon: Zap,
    iconBg: "bg-rose-50",
    iconColor: "text-rose-600",
    tag: "Performa",
    tagColor: "bg-rose-50 text-rose-700",
    title: "Cepat & Ringan",
    description:
      "Hasil ekstraksi dalam hitungan detik. Dibangun dengan Next.js 16 + FastAPI untuk pengalaman yang mulus di HP maupun desktop.",
    highlights: ["< 3 detik per struk", "Mobile-first design", "PWA ready"],
  },
];

export default function Features() {
  return (
    <section id="fitur" className="py-14 sm:py-20 px-5 bg-slate-50/50">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14">
          <span className="text-xs font-semibold text-emerald-600 uppercase tracking-widest">Fitur</span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mt-2 mb-3">
            Semua yang Kamu Butuhkan
          </h2>
          <p className="text-slate-500 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Dari scan struk hingga analitik keuangan — NotePay punya satu tujuan:{" "}
            <strong className="text-slate-700">catat lebih mudah, kelola lebih cerdas.</strong>
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white rounded-2xl border border-slate-100 p-5 sm:p-6 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl ${f.iconBg} flex items-center justify-center`}>
                    <Icon className={`w-4.5 h-4.5 sm:w-5 sm:h-5 ${f.iconColor}`} />
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${f.tagColor}`}>
                    {f.tag}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4">{f.description}</p>

                <ul className="space-y-1">
                  {f.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

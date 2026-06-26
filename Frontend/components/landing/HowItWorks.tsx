import { Camera, SealCheck, ChartBar } from "@phosphor-icons/react/dist/ssr";

const steps = [
  {
    icon: Camera,
    title: "Foto Struk Belanja",
    description:
      "Ambil foto struk thermal dari kamera HP atau upload dari galeri. NotePay mendukung struk dari minimarket, supermarket, restoran, dan apotek.",
    detail: "JPG · PNG · WEBP · Maks 10MB",
    detailIcon: "📎",
  },
  {
    icon: SealCheck,
    title: "AI Ekstrak & Konfirmasi",
    description:
      "Model YOLO mendeteksi region teks, CRNN membaca tiap karakter. Hasil muncul dalam hitungan detik — kamu tinggal konfirmasi jika ada yang perlu dikoreksi.",
    detail: "Deteksi: nama toko, item, tanggal, total",
    detailIcon: "🔍",
  },
  {
    icon: ChartBar,
    title: "Pantau di Dashboard",
    description:
      "Pengeluaran otomatis terkategorisasi dan masuk ke dashboard. Lihat tren bulanan, progress budget, dan dapatkan insight dari chatbot AI.",
    detail: "Kategori: Makanan, Belanja, Transport, dll.",
    detailIcon: "📊",
  },
];

export default function HowItWorks() {
  return (
    <section id="cara-kerja" className="py-14 sm:py-20 px-5">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10 sm:mb-16">
          <span className="text-xs font-semibold text-blue-600 uppercase tracking-widest">
            Cara Kerja
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mt-2 mb-3">
            3 Langkah, Selesai
          </h2>
          <p className="text-slate-500 max-w-lg mx-auto text-sm sm:text-base leading-relaxed">
            Dari foto struk ke laporan keuangan — otomatis, tanpa input manual yang membosankan.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            const colors = [
              { light: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-100", badge: "bg-emerald-500" },
              { light: "bg-blue-50",    text: "text-blue-700",    border: "border-blue-100",    badge: "bg-blue-500"    },
              { light: "bg-violet-50",  text: "text-violet-700",  border: "border-violet-100",  badge: "bg-violet-500"  },
            ][idx];
            return (
              <div
                key={idx}
                className={`rounded-2xl border ${colors.border} ${colors.light} p-5 sm:p-6 flex flex-col gap-3 hover:-translate-y-1 transition-transform duration-200`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl ${colors.badge} flex items-center justify-center shadow-sm shrink-0`}>
                    <Icon weight="fill" className="w-4 h-4 text-white" />
                  </div>
                  <span className={`text-xs font-bold ${colors.text} uppercase tracking-widest`}>
                    Langkah {idx + 1}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900">{s.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">{s.description}</p>

                <div className={`inline-flex items-center gap-1.5 text-xs ${colors.text} font-medium`}>
                  <span>{s.detailIcon}</span>
                  <span>{s.detail}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-10 sm:mt-12 bg-slate-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5 sm:gap-6 text-center sm:text-left">
          <div>
            <p className="text-white font-bold text-base sm:text-lg mb-1">Mau coba sekarang?</p>
            <p className="text-slate-400 text-sm">Daftar gratis, tidak perlu kartu kredit.</p>
          </div>
          <div className="flex gap-3 shrink-0 w-full sm:w-auto">
            <a
              href="/register"
              className="flex-1 sm:flex-none bg-emerald-500 hover:bg-emerald-400 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors text-center"
            >
              Mulai Gratis →
            </a>
            <a
              href="/login"
              className="flex-1 sm:flex-none bg-white/10 hover:bg-white/20 text-white font-medium text-sm px-5 py-2.5 rounded-xl transition-colors border border-white/10 text-center"
            >
              Masuk
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}

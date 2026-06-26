const stats = [
  { value: "80,51%", label: "Inklusi keuangan Gen Z Indonesia", source: "OJK SNLIK 2024" },
  { value: "66,46%", label: "Literasi keuangan — masih rendah",  source: "OJK SNLIK 2024" },
  { value: "59,4%",  label: "Kesulitan mengontrol pengeluaran",  source: "GoodStats 2024"  },
  { value: "< 3 dtk", label: "Waktu proses satu struk di NotePay", source: "Benchmark internal" },
];

export default function Stats() {
  return (
    <section className="py-12 sm:py-16 px-5 bg-slate-900">
      <div className="max-w-6xl mx-auto">
        {/* Headline */}
        <div className="text-center mb-8 sm:mb-10">
          <p className="text-slate-400 text-sm mb-2">Mengapa NotePay penting?</p>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">
            Gen Z Indonesia Butuh Solusi Nyata
          </h2>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {stats.map((s) => (
            <div
              key={s.label}
              className="bg-white/5 hover:bg-white/8 border border-white/10 rounded-2xl p-4 sm:p-5 text-center transition-colors"
            >
              <p className="text-2xl sm:text-3xl font-bold text-emerald-400 mb-1.5">{s.value}</p>
              <p className="text-xs sm:text-sm text-slate-300 leading-snug mb-2">{s.label}</p>
              <p className="text-xs text-slate-500">{s.source}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

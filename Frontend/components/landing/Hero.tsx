import Link from "next/link";
import { ScanLine, ArrowRight, ShieldCheck, Zap } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative pt-24 pb-16 sm:pt-28 sm:pb-20 px-5 overflow-hidden">
      {/* Background gradient blob */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[400px] sm:w-[600px] h-[400px] sm:h-[600px] rounded-full bg-emerald-50 blur-3xl opacity-60" />
        <div className="absolute top-20 -left-40 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] rounded-full bg-blue-50 blur-3xl opacity-40" />
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left — teks */}
          <div className="text-center lg:text-left">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-5 border border-emerald-100">
              <Zap className="w-3.5 h-3.5 shrink-0" />
              AI-Powered OCR · Tanpa API Berbayar
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight tracking-tight mb-4">
              Foto Struk,{" "}
              <span className="text-emerald-600">Keuangan Tercatat</span>{" "}
              Otomatis
            </h1>

            {/* Subheadline */}
            <p className="text-base sm:text-lg text-slate-500 leading-relaxed mb-7 max-w-lg mx-auto lg:mx-0">
              NotePay membaca struk belanjamu dengan AI OCR mandiri — ekstrak nama toko,
              item, dan total otomatis. Pantau pengeluaran tanpa ribet mencatat manual.
            </p>

            {/* Trust badges */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-3 mb-7">
              {[
                { icon: ShieldCheck, text: "Privasi terjaga" },
                { icon: Zap, text: "Proses < 3 detik" },
                { icon: ScanLine, text: "Akurasi tinggi" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Icon className="w-4 h-4 text-emerald-500" />
                  {text}
                </div>
              ))}
            </div>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3">
              <Link
                href="/register"
                className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-2xl font-medium text-sm transition-all shadow-sm hover:shadow-md"
              >
                Mulai Gratis
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#cara-kerja"
                className="flex items-center justify-center gap-2 text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-6 py-3 rounded-2xl font-medium text-sm transition-all"
              >
                Lihat Cara Kerja
              </a>
            </div>

            {/* Social proof mini */}
            <p className="text-xs text-slate-400 mt-5 text-center lg:text-left">
              Dibuat untuk Gen Z Indonesia · Coding Camp 2026 × DBS Foundation
            </p>
          </div>

          {/* Right — mockup dashboard card (desktop only) */}
          <div className="relative hidden lg:block">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl shadow-slate-200/60 p-5 relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-slate-400">Mei 2026</p>
                  <p className="text-base font-bold text-slate-900">Total Pengeluaran</p>
                </div>
                <span className="text-xs bg-emerald-50 text-emerald-600 font-semibold px-2.5 py-1 rounded-full">↓ 8%</span>
              </div>
              <p className="text-3xl font-bold text-slate-900 mb-4">Rp 2.550.000</p>

              <div className="flex items-end gap-1.5 h-16 mb-4">
                {[40, 65, 50, 80, 55, 70, 45, 85, 60, 75, 50, 90].map((h, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-sm ${i === 11 ? "bg-emerald-500" : "bg-slate-100"}`}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>

              <div className="space-y-2.5">
                {[
                  { nama: "Indomaret Sudirman", kat: "Belanja",   amount: "Rp 87.500", color: "bg-blue-100 text-blue-600"    },
                  { nama: "Kopi Kenangan",      kat: "F&B",       amount: "Rp 35.000", color: "bg-amber-100 text-amber-600"  },
                  { nama: "GrabCar",            kat: "Transport", amount: "Rp 28.000", color: "bg-emerald-100 text-emerald-600" },
                ].map((item) => (
                  <div key={item.nama} className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${item.color}`}>{item.kat}</span>
                      <span className="text-xs text-slate-600">{item.nama}</span>
                    </div>
                    <span className="text-xs font-semibold text-slate-800">{item.amount}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute -bottom-6 -left-8 bg-white rounded-2xl border border-slate-100 shadow-xl p-4 w-52 z-20">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center">
                  <ScanLine className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-xs font-semibold text-slate-700">Scan Selesai</span>
              </div>
              <p className="text-xs text-slate-500 mb-1">Indomaret Sudirman</p>
              <p className="text-sm font-bold text-slate-900">Rp 87.500</p>
              <p className="text-xs text-emerald-500 font-medium mt-0.5">✓ 5 item terdeteksi</p>
            </div>

            <div className="absolute -top-4 -right-4 bg-slate-900 text-white rounded-2xl shadow-xl p-4 w-44 z-20">
              <p className="text-xs text-slate-400 mb-1">Akurasi OCR</p>
              <p className="text-2xl font-bold">92%</p>
              <div className="w-full bg-slate-700 rounded-full h-1.5 mt-2">
                <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: "92%" }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

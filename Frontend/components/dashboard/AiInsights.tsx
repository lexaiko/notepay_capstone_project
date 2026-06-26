"use client";

import { Sparkles, TrendingDown, AlertCircle, Lightbulb, TrendingUp, ChevronRight } from "lucide-react";

const INSIGHTS = [
  {
    type: "warning",
    icon: TrendingDown,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-500",
    title: "Pengeluaran makan naik 15% bulan ini",
    description: "Dibanding bulan lalu, pengeluaran Makanan & Minumanmu meningkat Rp 127.000. Coba meal prep untuk menekan biaya.",
    actionLabel: "Lihat Rincian",
    actionColor: "text-amber-600 border-amber-200 hover:bg-amber-50",
  },
  {
    type: "alert",
    icon: AlertCircle,
    iconBg: "bg-red-50",
    iconColor: "text-red-500",
    title: "Aktivitas belanja tidak biasa",
    description: "Kamu sudah 5x transaksi di minimarket minggu ini, total Rp 312.000 — lebih tinggi dari pola biasamu.",
    actionLabel: "Tinjau Transaksi",
    actionColor: "text-red-600 border-red-200 hover:bg-red-50",
  },
  {
    type: "tip",
    icon: Lightbulb,
    iconBg: "bg-slate-100",
    iconColor: "text-slate-500",
    title: "Rekomendasi budget",
    description: "Berdasarkan pengeluaranmu, kami sarankan batas budget Makanan & Minuman Rp 1.200.000/bulan agar lebih hemat.",
    actionLabel: "Terapkan Budget",
    actionColor: "text-slate-600 border-slate-200 hover:bg-slate-50",
  },
  {
    type: "positive",
    icon: TrendingUp,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-500",
    title: "Transportasi lebih hemat! 🎉",
    description: "Pengeluaran transportasimu turun 22% bulan ini. Kebiasaan ini bisa menghemat hingga Rp 600.000/tahun.",
    actionLabel: "Lihat Detail",
    actionColor: "text-emerald-600 border-emerald-200 hover:bg-emerald-50",
  },
];

const BUDGET_RECS = [
  {
    label: "Makanan & Minuman",
    current: 1380000,
    recommended: 1200000,
    tip: "Coba masak sendiri 2x seminggu untuk hemat ~Rp 180.000/bulan",
  },
  {
    label: "Belanja",
    current: 650000,
    recommended: 500000,
    tip: "Tunggu 24 jam sebelum membeli barang impulsif",
  },
  {
    label: "Hiburan",
    current: 275000,
    recommended: 200000,
    tip: "Manfaatkan promo langganan bundling untuk hemat lebih",
  },
];

const fmtRupiah = (v: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);

export default function AiInsights() {
  return (
    <div className="space-y-4">
      {/* Section header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-sm">
          <Sparkles className="w-4.5 h-4.5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">AI Insights</h2>
          <p className="text-xs text-slate-400">Rekomendasi personal berdasarkan pola belanjamu</p>
        </div>
      </div>

      {/* Insight cards — 2x2 grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {INSIGHTS.map((ins) => {
          const Icon = ins.icon;
          return (
            <div
              key={ins.title}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col gap-3 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-xl ${ins.iconBg} flex items-center justify-center shrink-0 mt-0.5`}>
                  <Icon className={`w-4.5 h-4.5 ${ins.iconColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800 leading-snug">{ins.title}</p>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{ins.description}</p>
                </div>
              </div>
              <button
                className={`self-start text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1 ${ins.actionColor}`}
              >
                {ins.actionLabel}
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Budget recommendations */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <h3 className="font-bold text-slate-900 mb-4">Rekomendasi Budget</h3>
        <div className="space-y-5">
          {BUDGET_RECS.map((rec) => {
            const pct = Math.min(100, Math.round((rec.current / rec.recommended) * 100));
            const over = rec.current > rec.recommended;
            const barPct = over
              ? 100
              : Math.round((rec.current / rec.recommended) * 100);

            return (
              <div key={rec.label}>
                {/* Label + values */}
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-sm font-bold ${over ? "text-slate-900" : "text-slate-700"}`}>
                    {rec.label}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-slate-500">Saat ini: <strong className="text-slate-800">{fmtRupiah(rec.current)}</strong></span>
                    <span className="text-slate-300">→</span>
                    <span className="font-bold text-emerald-600">{fmtRupiah(rec.recommended)}</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="relative w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  {/* Recommended fill (emerald) */}
                  <div
                    className="absolute inset-y-0 left-0 bg-emerald-400 rounded-full"
                    style={{ width: `${Math.min(100, Math.round((rec.recommended / Math.max(rec.current, rec.recommended)) * 100))}%` }}
                  />
                  {/* Current fill (red if over) */}
                  <div
                    className={`absolute inset-y-0 left-0 rounded-full transition-all ${over ? "bg-red-400" : "bg-emerald-500"}`}
                    style={{ width: `${Math.min(100, Math.round((rec.current / Math.max(rec.current, rec.recommended)) * 100))}%` }}
                  />
                </div>

                {/* Tip */}
                <div className="flex items-start gap-1.5 mt-1.5">
                  <Lightbulb className="w-3 h-3 text-slate-400 mt-0.5 shrink-0" />
                  <p className="text-xs text-slate-400">{rec.tip}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

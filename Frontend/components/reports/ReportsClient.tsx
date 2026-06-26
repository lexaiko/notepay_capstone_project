"use client";

import { useState, useEffect } from "react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import {
  Download, TrendingUp, TrendingDown, Wallet,
  ArrowUpRight, ArrowDownRight, Receipt,
  CalendarDays, ChevronDown, ShoppingBag, Coffee,
  Home, HeartPulse, Zap, Shirt, Package,
} from "lucide-react";
import {
  apiGetTrend, apiGetByCategory, apiGetDashboardSummary, apiGetTransactions,
} from "@/lib/api";
import type { TrendPoint, CategoryBreakdown, DashboardSummary } from "@/lib/api";

// ── Constants ──────────────────────────────────────────────

const MONTHS = ["Januari","Februari","Maret","April","Mei","Juni",
                "Juli","Agustus","September","Oktober","November","Desember"];

const CATEGORY_COLORS: Record<string, string> = {
  "Makanan & Minuman":      "#f59e0b",
  "Kebersihan & Perawatan": "#3b82f6",
  "Rumah Tangga":           "#f97316",
  "Kesehatan & Farmasi":    "#ec4899",
  "Elektronik & Pulsa":     "#8b5cf6",
  "Pakaian & Aksesori":     "#6366f1",
  "Lain-lain":              "#94a3b8",
};
const CATEGORY_ICONS: Record<string, React.ElementType> = {
  "Makanan & Minuman":      Coffee,
  "Kebersihan & Perawatan": ShoppingBag,
  "Rumah Tangga":           Home,
  "Kesehatan & Farmasi":    HeartPulse,
  "Elektronik & Pulsa":     Zap,
  "Pakaian & Aksesori":     Shirt,
  "Lain-lain":              Package,
};

// ── Helpers ───────────────────────────────────────────────

const fmtRupiah = (v: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);

const fmtShort = (v: number) =>
  v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}jt` : v >= 1000 ? `${(v / 1000).toFixed(0)}rb` : String(v);

// ── Custom tooltip ─────────────────────────────────────────

function ChartTooltip({ active, payload, label }: {
  active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-100 rounded-xl shadow-lg p-3 text-xs min-w-36">
      <p className="font-semibold text-slate-600 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
            <span className="text-slate-500">{p.name}</span>
          </div>
          <span className="font-semibold" style={{ color: p.color }}>{fmtShort(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

// ── Circular progress ──────────────────────────────────────

function RingProgress({ percent, color, size = 100, stroke = 9 }: {
  percent: number; color: string; size?: number; stroke?: number;
}) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - Math.min(1, percent / 100) * circ;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#f1f5f9" strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.7s ease" }} />
    </svg>
  );
}

// ── Skeleton ───────────────────────────────────────────────

function Skeleton({ h, w = "w-full" }: { h: string; w?: string }) {
  return <div className={`${h} ${w} bg-slate-100 rounded-xl animate-pulse`} />;
}

// ── Main ───────────────────────────────────────────────────

export default function ReportsClient() {
  const now = new Date();
  const [selectedBulan, setSelectedBulan] = useState(now.getMonth() + 1);
  const [selectedTahun]                   = useState(now.getFullYear());

  const [trend,     setTrend]     = useState<TrendPoint[]>([]);
  const [breakdown, setBreakdown] = useState<CategoryBreakdown | null>(null);
  const [summary,   setSummary]   = useState<DashboardSummary | null>(null);
  const [receiptsCount, setReceiptsCount] = useState(0);
  const [loading,   setLoading]   = useState(true);

  // Fetch trend & receipt count once
  useEffect(() => {
    apiGetTrend(6).then(setTrend).catch(() => {});
    apiGetTransactions({ limit: 1000 }).then((r) => setReceiptsCount(r.meta?.total ?? 0)).catch(() => {});
  }, []);

  // Fetch breakdown & summary when month changes
  useEffect(() => {
    setLoading(true);
    Promise.allSettled([
      apiGetByCategory(selectedBulan, selectedTahun),
      apiGetDashboardSummary(selectedBulan, selectedTahun),
    ]).then(([b, s]) => {
      if (b.status === "fulfilled") setBreakdown(b.value);
      if (s.status === "fulfilled") setSummary(s.value);
      setLoading(false);
    });
  }, [selectedBulan, selectedTahun]);

  // ── Derived values ─────────────────────────────────────

  const totalPengeluaran = summary?.total_pengeluaran ?? 0;
  const totalPendapatan  = summary?.total_pemasukan   ?? 0;
  const totalTabungan    = Math.max(0, totalPendapatan - totalPengeluaran);
  const netCashflow      = totalPendapatan - totalPengeluaran;
  const savingRate       = totalPendapatan > 0 ? Math.round((totalTabungan / totalPendapatan) * 100) : 0;
  const srColor          = savingRate >= 20 ? "#10b981" : savingRate >= 10 ? "#f59e0b" : "#f43f5e";
  const srLabel          = savingRate >= 20 ? "Sangat baik! 🎉" : savingRate >= 10 ? "Mendekati target" : "Perlu ditingkatkan";

  // Trend chart data — add tabungan column
  const trendChartData = trend.map((t) => ({
    bulan:       t.label,
    pendapatan:  t.total_pemasukan,
    pengeluaran: t.total_pengeluaran,
    tabungan:    Math.max(0, t.total_pemasukan - t.total_pengeluaran),
  }));

  // Category chart data
  const catData = (breakdown?.breakdown ?? []).map((b) => ({
    name:   b.category,
    value:  b.amount,
    color:  CATEGORY_COLORS[b.category] ?? "#94a3b8",
    icon:   CATEGORY_ICONS[b.category]  ?? Package,
    budget: summary?.budget_usage.find((u) => u.category === b.category)?.budget ?? 0,
    prev:   0, // tidak ada data bulan lalu dari API saat ini
  }));

  // Diff vs prev month (dari trend)
  const currentIdx = trend.findIndex((t) => t.bulan === selectedBulan && t.tahun === selectedTahun);
  const prevTrend  = currentIdx > 0 ? trend[currentIdx - 1] : null;
  const diffPct    = prevTrend && prevTrend.total_pengeluaran > 0
    ? Math.round(((totalPengeluaran - prevTrend.total_pengeluaran) / prevTrend.total_pengeluaran) * 100)
    : 0;

  // Bulan yang tersedia untuk selector (dari trend)
  const availableMonths = trend.length > 0
    ? trend.map((t) => ({ bulan: t.bulan, tahun: t.tahun, label: `${MONTHS[t.bulan - 1]} ${t.tahun}` }))
    : [{ bulan: selectedBulan, tahun: selectedTahun, label: `${MONTHS[selectedBulan - 1]} ${selectedTahun}` }];

  return (
    <div className="max-w-5xl mx-auto space-y-5">

      {/* Header + Summary hero digabung */}
      <div className="bg-gradient-to-br from-[#0F172B] to-emerald-600 rounded-2xl p-5 sm:p-6 shadow-sm shadow-slate-900/20">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Laporan Keuangan</h1>
            <p className="text-sm text-emerald-100 mt-0.5">Analisis lengkap keuanganmu</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex items-center">
              <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70 pointer-events-none" />
              <select
                value={`${selectedBulan}-${selectedTahun}`}
                onChange={(e) => { const [b] = e.target.value.split("-").map(Number); setSelectedBulan(b); }}
                className="appearance-none bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl pl-9 pr-9 py-2.5 text-sm font-semibold text-white outline-none cursor-pointer transition-all"
              >
                {availableMonths.map((m) => (
                  <option key={`${m.bulan}-${m.tahun}`} value={`${m.bulan}-${m.tahun}`} className="text-slate-900">{m.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70 pointer-events-none" />
            </div>
          </div>
        </div>
        <p className="text-emerald-100 text-xs font-medium uppercase tracking-wider mb-4">
          Ringkasan {MONTHS[selectedBulan - 1]} {selectedTahun}
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-0 sm:divide-x sm:divide-white/20">
          {[
            { label: "Pendapatan",   value: totalPendapatan,       sub: "Bulan ini",                                            icon: TrendingUp,                                   color: "text-white" },
            { label: "Pengeluaran",  value: totalPengeluaran,      sub: diffPct !== 0 ? `${diffPct > 0 ? "+" : ""}${diffPct}% vs lalu` : "Bulan ini", icon: diffPct > 0 ? ArrowUpRight : ArrowDownRight, color: diffPct > 0 ? "text-red-200" : "text-white" },
            { label: "Tabungan",     value: totalTabungan,         sub: `${savingRate}% saving rate`,                           icon: Wallet,                                       color: "text-white" },
            { label: "Net Cashflow", value: Math.abs(netCashflow), sub: netCashflow >= 0 ? "Surplus" : "Defisit",               icon: netCashflow >= 0 ? TrendingUp : TrendingDown, color: netCashflow >= 0 ? "text-white" : "text-red-200" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="sm:px-5 first:pl-0 last:pr-0">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                  <p className="text-xs text-emerald-100 font-medium">{item.label}</p>
                </div>
                {loading
                  ? <div className="h-6 w-20 bg-white/20 rounded animate-pulse" />
                  : <p className="text-lg sm:text-xl font-bold text-white leading-tight">{fmtShort(item.value)}</p>
                }
                <p className={`text-[11px] mt-0.5 font-medium ${item.color}`}>{loading ? "" : item.sub}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Trend chart */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h3 className="font-semibold text-slate-900">Tren Keuangan</h3>
            <p className="text-xs text-slate-400 mt-0.5">Pendapatan, pengeluaran & tabungan</p>
          </div>
          <div className="flex flex-wrap justify-end gap-x-3 gap-y-1 text-[11px] text-slate-400">
            {[{ color: "#3b82f6", label: "Pendapatan" }, { color: "#f43f5e", label: "Pengeluaran" }, { color: "#10b981", label: "Tabungan" }].map((l) => (
              <span key={l.label} className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: l.color }} />
                {l.label}
              </span>
            ))}
          </div>
        </div>
        {trendChartData.length === 0
          ? <Skeleton h="h-[200px]" />
          : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendChartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  {[{ id: "gP", color: "#3b82f6" }, { id: "gK", color: "#f43f5e" }, { id: "gT", color: "#10b981" }].map((g) => (
                    <linearGradient key={g.id} id={g.id} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={g.color} stopOpacity={0.15} />
                      <stop offset="95%" stopColor={g.color} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={fmtShort} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={36} />
                <Tooltip content={<ChartTooltip />} allowEscapeViewBox={{ x: false, y: true }} wrapperStyle={{ zIndex: 50 }} />
                <Area type="monotone" dataKey="pendapatan"  name="Pendapatan"  stroke="#3b82f6" strokeWidth={2} fill="url(#gP)" dot={false} isAnimationActive={false} activeDot={{ r: 5, fill: "#3b82f6", stroke: "#fff", strokeWidth: 2 }} />
                <Area type="monotone" dataKey="pengeluaran" name="Pengeluaran" stroke="#f43f5e" strokeWidth={2} fill="url(#gK)" dot={false} isAnimationActive={false} activeDot={{ r: 5, fill: "#f43f5e", stroke: "#fff", strokeWidth: 2 }} />
                <Area type="monotone" dataKey="tabungan"    name="Tabungan"    stroke="#10b981" strokeWidth={2} fill="url(#gT)" dot={false} isAnimationActive={false} activeDot={{ r: 5, fill: "#10b981", stroke: "#fff", strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          )
        }
      </div>

      {/* Category breakdown */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <h3 className="font-semibold text-slate-900 mb-1">Breakdown Kategori</h3>
        <p className="text-xs text-slate-400 mb-5">Realisasi vs budget bulan {MONTHS[selectedBulan - 1]}</p>

        {loading ? (
          <div className="space-y-5">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} h="h-10" />)}</div>
        ) : catData.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">Belum ada transaksi bulan ini</p>
        ) : (
          <div className="space-y-5">
            {catData.map((cat) => {
              const pct    = cat.budget > 0 ? Math.round((cat.value / cat.budget) * 100) : 0;
              const over   = pct >= 90;
              const Icon   = cat.icon;
              return (
                <div key={cat.name}>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: cat.color + "18" }}>
                      <Icon className="w-4 h-4" style={{ color: cat.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-800 truncate">{cat.name}</span>
                        <span className="text-sm font-bold text-slate-900 ml-2">{fmtShort(cat.value)}</span>
                      </div>
                      <div className="relative w-full bg-slate-100 rounded-full h-2 mt-1.5 overflow-hidden">
                        <div className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, cat.budget > 0 ? pct : 30)}%`, backgroundColor: over ? "#f43f5e" : cat.color }} />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 pl-11">
                    <span className={over ? "text-red-500 font-semibold" : ""}>{cat.budget > 0 ? `${pct}% dari budget${over ? " ⚠️" : ""}` : "Belum ada budget"}</span>
                    {cat.budget > 0 && <span>Budget: {fmtShort(cat.budget)}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Saving rate + Donut */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Saving rate */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h3 className="font-semibold text-slate-900 mb-0.5">Saving Rate</h3>
          <p className="text-xs text-slate-400 mb-4">Rasio tabungan terhadap pendapatan</p>
          {loading ? <Skeleton h="h-24" /> : (
            <div className="flex items-center gap-5">
              <div className="relative shrink-0">
                <RingProgress percent={savingRate} color={srColor} size={96} stroke={9} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-black" style={{ color: srColor }}>{savingRate}%</span>
                </div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-800">{srLabel}</p>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">Target ideal: <strong className="text-emerald-600">≥ 20%</strong></p>
                <div className="mt-3 space-y-1.5">
                  {[{ label: "Pendapatan", value: totalPendapatan, color: "bg-blue-400" }, { label: "Tabungan", value: totalTabungan, color: "bg-emerald-400" }].map((item) => (
                    <div key={item.label} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5"><span className={`w-2 h-2 rounded-full ${item.color}`} /><span className="text-slate-500">{item.label}</span></div>
                      <span className="font-semibold text-slate-700">{fmtShort(item.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Donut */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h3 className="font-semibold text-slate-900 mb-0.5">Komposisi Pengeluaran</h3>
          <p className="text-xs text-slate-400 mb-4">{MONTHS[selectedBulan - 1]} {selectedTahun}</p>
          {loading || catData.length === 0 ? <Skeleton h="h-[120px]" /> : (
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <ResponsiveContainer width={120} height={120}>
                  <PieChart>
                    <Pie data={catData} cx="50%" cy="50%" innerRadius={34} outerRadius={55} paddingAngle={2} dataKey="value" startAngle={90} endAngle={-270} isAnimationActive={false}>
                      {catData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => [fmtRupiah(Number(v)), ""]} contentStyle={{ borderRadius: "10px", border: "1px solid #f1f5f9", fontSize: "11px" }} allowEscapeViewBox={{ x: true, y: true }} wrapperStyle={{ zIndex: 50 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <p className="text-[9px] text-slate-400">Total</p>
                  <p className="text-xs font-bold text-slate-800">{fmtShort(totalPengeluaran)}</p>
                </div>
              </div>
              <div className="flex-1 space-y-2">
                {catData.slice(0, 5).map((cat) => {
                  const Icon = cat.icon;
                  const pct  = totalPengeluaran > 0 ? Math.round((cat.value / totalPengeluaran) * 100) : 0;
                  return (
                    <div key={cat.name} className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: cat.color + "18" }}>
                        <Icon className="w-3 h-3" style={{ color: cat.color }} />
                      </div>
                      <div className="flex-1 min-w-0 flex items-center justify-between">
                        <span className="text-[11px] text-slate-600 truncate max-w-[90px]">{cat.name}</span>
                        <span className="text-[11px] font-bold text-slate-800 shrink-0 ml-1">{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Receipts count */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center">
            <Receipt className="w-4 h-4 text-violet-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">
              {summary?.jumlah_transaksi ?? 0} transaksi bulan ini · {receiptsCount} total
            </p>
            <p className="text-xs text-slate-400 mt-0.5">Scan lebih banyak untuk laporan yang lebih akurat</p>
          </div>
        </div>
        <a href="/scan" className="text-xs font-semibold text-violet-600 hover:text-violet-700 border border-violet-200 hover:bg-violet-50 px-3 py-1.5 rounded-xl transition-colors shrink-0">
          Scan Struk →
        </a>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles, TrendingDown, AlertCircle, Lightbulb,
  TrendingUp, ChevronRight, Store, RefreshCw,
} from "lucide-react";
import {
  apiGetDashboardSummary, apiGetByCategory, apiGetTrend, apiGetTransactions,
  type DashboardSummary, type CategoryBreakdown, type TrendPoint, type Transaction,
} from "@/lib/api";

// ── Helpers ───────────────────────────────────────────────────────────────────

const fmtRupiah = (v: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];

function prevMonth(bulan: number, tahun: number) {
  return bulan === 1 ? { bulan: 12, tahun: tahun - 1 } : { bulan: bulan - 1, tahun };
}

// ── Computed insight helpers ──────────────────────────────────────────────────

interface InsightCard {
  icon:        React.ElementType;
  iconBg:      string;
  iconColor:   string;
  badge:       string;
  badgeBg:     string;
  title:       string;
  description: string;
  actionLabel: string;
  actionColor: string;
  href:        string;
}

function buildInsightCards(
  summary:    DashboardSummary,
  prevSummary: DashboardSummary | null,
  topStore:   { name: string; visits: number; total: number } | null,
  topCat:     { category: string; amount: number; percent: number } | null,
  budgetAlert: { category: string; budget: number; spent: number; remaining: number; percent: number } | null,
): InsightCard[] {
  const cards: InsightCard[] = [];
  const now = new Date();

  // 1. Top store card
  if (topStore && topStore.visits >= 2) {
    const avg = Math.round(topStore.total / topStore.visits);
    cards.push({
      icon:        Store,
      iconBg:      "bg-blue-50",
      iconColor:   "text-blue-500",
      badge:       "Pola Belanja",
      badgeBg:     "bg-blue-50 text-blue-600 border-blue-200",
      title:       `${topStore.name} jadi toko favoritmu`,
      description: `Kamu sudah ${topStore.visits}× transaksi di ${topStore.name} bulan ini dengan total ${fmtRupiah(topStore.total)} — rata-rata ${fmtRupiah(avg)} per kunjungan.`,
      actionLabel: "Lihat Transaksi",
      actionColor: "text-blue-600 border-blue-200 hover:bg-blue-50",
      href:        "/transactions",
    });
  }

  // 2. Budget alert card
  if (budgetAlert) {
    const remaining = budgetAlert.remaining;
    const daysLeft  = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate();
    cards.push({
      icon:        AlertCircle,
      iconBg:      "bg-red-50",
      iconColor:   "text-red-500",
      badge:       "Budget",
      badgeBg:     "bg-red-50 text-red-600 border-red-200",
      title:       `${budgetAlert.category} mendekati batas`,
      description: `Pengeluaran kategori ini sudah ${fmtRupiah(budgetAlert.spent)} dari budget ${fmtRupiah(budgetAlert.budget)} — tersisa ${fmtRupiah(remaining < 0 ? 0 : remaining)}. Masih ada ${daysLeft} hari tersisa.`,
      actionLabel: "Atur Budget",
      actionColor: "text-red-600 border-red-200 hover:bg-red-50",
      href:        "/settings#budget",
    });
  }

  // 3. Spending trend vs last month
  if (prevSummary && prevSummary.total_pengeluaran > 0) {
    const diff    = summary.total_pengeluaran - prevSummary.total_pengeluaran;
    const diffPct = Math.round(Math.abs(diff) / prevSummary.total_pengeluaran * 100);
    const prevName = MONTH_NAMES[(prevSummary.bulan - 1)];
    if (diff < 0) {
      cards.push({
        icon:        TrendingUp,
        iconBg:      "bg-emerald-50",
        iconColor:   "text-emerald-500",
        badge:       "Pencapaian",
        badgeBg:     "bg-emerald-50 text-emerald-600 border-emerald-200",
        title:       `Pengeluaran turun ${diffPct}% dari ${prevName} 🎉`,
        description: `Dibanding ${prevName}, pengeluaranmu berkurang ${fmtRupiah(Math.abs(diff))}. Konsistensi ini bisa menghemat lebih banyak ke depannya. Pertahankan!`,
        actionLabel: "Lihat Laporan",
        actionColor: "text-emerald-600 border-emerald-200 hover:bg-emerald-50",
        href:        "/reports",
      });
    } else if (diff > 0 && diffPct >= 10) {
      cards.push({
        icon:        TrendingDown,
        iconBg:      "bg-amber-50",
        iconColor:   "text-amber-500",
        badge:       "Peringatan",
        badgeBg:     "bg-amber-50 text-amber-600 border-amber-200",
        title:       `Pengeluaran naik ${diffPct}% dari ${prevName}`,
        description: `Dibanding ${prevName}, pengeluaranmu bertambah ${fmtRupiah(diff)}. Cek laporan untuk melihat kategori mana yang meningkat.`,
        actionLabel: "Lihat Laporan",
        actionColor: "text-amber-600 border-amber-200 hover:bg-amber-50",
        href:        "/reports",
      });
    }
  }

  // 4. Top category insight
  if (topCat && topCat.percent >= 30) {
    cards.push({
      icon:        Lightbulb,
      iconBg:      "bg-violet-50",
      iconColor:   "text-violet-500",
      badge:       "Kategori",
      badgeBg:     "bg-violet-50 text-violet-600 border-violet-200",
      title:       `${topCat.category} dominasi ${topCat.percent}% pengeluaran`,
      description: `Total ${fmtRupiah(topCat.amount)} dialokasikan ke ${topCat.category} bulan ini. Cek apakah sesuai dengan prioritas keuanganmu.`,
      actionLabel: "Lihat Detail",
      actionColor: "text-violet-600 border-violet-200 hover:bg-violet-50",
      href:        "/reports",
    });
  }

  return cards;
}

// ── Store frequency from transactions ─────────────────────────────────────────

function computeTopStores(txs: Transaction[]) {
  const map: Record<string, { visits: number; total: number }> = {};
  txs.forEach((tx) => {
    const name = tx.nama_toko?.trim() || null;
    if (!name) return;
    map[name] = map[name] ?? { visits: 0, total: 0 };
    map[name].visits += 1;
    map[name].total  += tx.total;
  });
  return Object.entries(map)
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.visits - a.visits || b.total - a.total)
    .slice(0, 5);
}

const STORE_COLORS = ["bg-blue-500","bg-amber-500","bg-emerald-500","bg-violet-500","bg-pink-500"];

// ─────────────────────────────────────────────────────────────────────────────

export default function InsightsClient() {
  const now    = new Date();
  const bulan  = now.getMonth() + 1;
  const tahun  = now.getFullYear();
  const prev   = prevMonth(bulan, tahun);

  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState<string | null>(null);
  const [summary,     setSummary]     = useState<DashboardSummary | null>(null);
  const [prevSummary, setPrevSummary] = useState<DashboardSummary | null>(null);
  const [byCategory,  setByCategory]  = useState<CategoryBreakdown | null>(null);
  const [trend,       setTrend]       = useState<TrendPoint[]>([]);
  const [topStores,   setTopStores]   = useState<{ name: string; visits: number; total: number }[]>([]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, ps, bc, tr, txRes] = await Promise.all([
        apiGetDashboardSummary(bulan, tahun),
        apiGetDashboardSummary(prev.bulan, prev.tahun).catch(() => null),
        apiGetByCategory(bulan, tahun),
        apiGetTrend(6),
        apiGetTransactions({ bulan, tahun, limit: 100 }),
      ]);
      setSummary(s);
      setPrevSummary(ps);
      setByCategory(bc);
      setTrend(tr);
      setTopStores(computeTopStores(txRes.transactions));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat insights");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // ── Computed values ──────────────────────────────────────────────────────────

  const topStore   = topStores[0] ?? null;
  const topCat     = byCategory?.breakdown[0] ?? null;
  const maxVisits  = topStores[0]?.visits ?? 1;
  const budgetAlert = summary?.budget_usage
    .filter((b) => b.percent >= 75)
    .sort((a, b) => b.percent - a.percent)[0] ?? null;

  const insightCards = summary
    ? buildInsightCards(summary, prevSummary, topStore, topCat, budgetAlert)
    : [];

  const monthLabel = `${MONTH_NAMES[bulan - 1]} ${tahun}`;

  // ── Loading state ────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">AI Insights</h1>
            <p className="text-sm text-slate-400 mt-0.5">Menganalisis data keuanganmu...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[1,2,3,4].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 h-36 animate-pulse">
              <div className="flex gap-3">
                <div className="w-9 h-9 bg-slate-100 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-3 bg-slate-100 rounded w-1/3" />
                  <div className="h-4 bg-slate-100 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-3 bg-slate-100 rounded w-2/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Error state ───────────────────────────────────────────────────────────────

  if (error) {
    return (
      <div className="max-w-5xl mx-auto flex flex-col items-center justify-center py-24 gap-3">
        <p className="text-slate-500">{error}</p>
        <button onClick={load} className="flex items-center gap-1.5 text-sm text-emerald-600 font-medium">
          <RefreshCw className="w-3.5 h-3.5" /> Coba lagi
        </button>
      </div>
    );
  }

  // ── Empty state ───────────────────────────────────────────────────────────────

  if (!summary || summary.jumlah_transaksi === 0) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="flex items-start gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">AI Insights</h1>
            <p className="text-sm text-slate-400 mt-0.5">{monthLabel}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-10 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 bg-violet-50 rounded-full flex items-center justify-center text-2xl">✨</div>
          <div>
            <p className="font-bold text-slate-800">Belum ada data bulan ini</p>
            <p className="text-sm text-slate-400 mt-1">Scan struk belanjamu agar AI bisa menganalisis pola pengeluaranmu.</p>
          </div>
          <Link href="/scan" className="bg-slate-900 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-slate-800 transition-colors">
            Scan Struk Sekarang
          </Link>
        </div>
      </div>
    );
  }

  // ── Main render ───────────────────────────────────────────────────────────────

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* Header */}
      <div className="bg-gradient-to-br from-[#0F172B] to-emerald-600 rounded-2xl p-5 shadow-sm shadow-slate-900/20 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">AI Insights</h1>
          <p className="text-sm text-emerald-100 mt-0.5">
            Berdasarkan <strong className="text-white">{summary.jumlah_transaksi} transaksi</strong> · {monthLabel}
          </p>
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total Keluar",  value: fmtRupiah(summary.total_pengeluaran), color: "text-red-600" },
          { label: "Total Masuk",   value: fmtRupiah(summary.total_pemasukan),   color: "text-emerald-600" },
          { label: "Saldo",         value: fmtRupiah(summary.saldo),             color: summary.saldo >= 0 ? "text-slate-900" : "text-red-600" },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-3 sm:p-4 text-center">
            <p className="text-[10px] sm:text-xs text-slate-400 mb-1">{item.label}</p>
            <p className={`text-xs sm:text-sm font-bold ${item.color} leading-tight`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Insight cards */}
      {insightCards.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Insight Terkini</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {insightCards.map((ins) => {
              const Icon = ins.icon;
              return (
                <div key={ins.title} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl ${ins.iconBg} flex items-center justify-center shrink-0 mt-0.5`}>
                      <Icon className={`w-4 h-4 ${ins.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border mb-1 ${ins.badgeBg}`}>
                        {ins.badge}
                      </span>
                      <p className="text-sm font-bold text-slate-800 leading-snug">{ins.title}</p>
                      <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{ins.description}</p>
                    </div>
                  </div>
                  <Link href={ins.href} className={`self-start text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1 ${ins.actionColor}`}>
                    {ins.actionLabel}
                    <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Top stores + Category breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Top stores */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
              <Store className="w-3.5 h-3.5 text-blue-500" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Toko Paling Sering Dikunjungi</h3>
              <p className="text-[10px] text-slate-400">{monthLabel}</p>
            </div>
          </div>

          {topStores.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">Belum ada data toko</p>
          ) : (
            <div className="space-y-3">
              {topStores.map((store, idx) => {
                const barPct = Math.round((store.visits / maxVisits) * 100);
                return (
                  <div key={store.name}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-bold text-slate-400 w-4 shrink-0">{idx + 1}</span>
                        <span className="text-sm font-medium text-slate-700 truncate">{store.name}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        <span className="text-xs text-slate-400">{store.visits}×</span>
                        <span className="text-xs font-semibold text-slate-700">{fmtRupiah(store.total)}</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div className={`h-1.5 rounded-full transition-all duration-500 ${STORE_COLORS[idx] ?? "bg-slate-400"}`}
                        style={{ width: `${barPct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Category breakdown */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-violet-50 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-violet-500" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Pengeluaran per Kategori</h3>
              <p className="text-[10px] text-slate-400">{monthLabel}</p>
            </div>
          </div>

          {!byCategory || byCategory.breakdown.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">Belum ada data kategori</p>
          ) : (
            <div className="space-y-3">
              {byCategory.breakdown.slice(0, 5).map((cat, idx) => (
                <div key={cat.category}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-bold text-slate-400 w-4 shrink-0">{idx + 1}</span>
                      <span className="text-sm font-medium text-slate-700 truncate">{cat.category}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="text-xs text-slate-400">{cat.percent}%</span>
                      <span className="text-xs font-semibold text-slate-700">{fmtRupiah(cat.amount)}</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div className={`h-1.5 rounded-full transition-all duration-500 ${STORE_COLORS[idx] ?? "bg-slate-400"}`}
                      style={{ width: `${cat.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Budget usage */}
      {summary.budget_usage.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-violet-50 flex items-center justify-center">
                <Lightbulb className="w-3.5 h-3.5 text-violet-500" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Status Budget Bulan Ini</h3>
                <p className="text-[10px] text-slate-400">{monthLabel}</p>
              </div>
            </div>
            <Link href="/settings#budget" className="text-xs font-semibold text-violet-600 border border-violet-200 hover:bg-violet-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
              Kelola <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-4">
            {summary.budget_usage.map((b) => {
              const over    = b.percent > 100;
              const warning = b.percent >= 75 && !over;
              return (
                <div key={b.category}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-semibold text-slate-700">{b.category}</span>
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className={`font-bold ${over ? "text-red-500" : warning ? "text-amber-500" : "text-slate-700"}`}>
                        {fmtRupiah(b.spent)}
                      </span>
                      <span className="text-slate-300">/</span>
                      <span className="text-slate-500">{fmtRupiah(b.budget)}</span>
                      <span className={`font-semibold px-1.5 py-0.5 rounded-full text-[10px] ${
                        over    ? "bg-red-50 text-red-500" :
                        warning ? "bg-amber-50 text-amber-600" :
                                  "bg-emerald-50 text-emerald-600"
                      }`}>
                        {b.percent}%
                      </span>
                    </div>
                  </div>
                  <div className="relative w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`absolute inset-y-0 left-0 rounded-full transition-all duration-500 ${
                        over ? "bg-red-400" : warning ? "bg-amber-400" : "bg-emerald-400"
                      }`}
                      style={{ width: `${Math.min(b.percent, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Trend chart (sparkline bar) */}
      {trend.length > 1 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Tren Pengeluaran 6 Bulan</h3>
              <p className="text-[10px] text-slate-400">Pengeluaran vs Pemasukan</p>
            </div>
          </div>

          <div className="flex items-end gap-1.5 h-24">
            {(() => {
              const maxVal = Math.max(...trend.map((t) => Math.max(t.total_pengeluaran, t.total_pemasukan)), 1);
              return trend.map((t) => {
                const spendH   = Math.round((t.total_pengeluaran / maxVal) * 88);
                const incomeH  = Math.round((t.total_pemasukan   / maxVal) * 88);
                const isActive = t.bulan === bulan && t.tahun === tahun;
                return (
                  <div key={t.label} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full flex items-end justify-center gap-0.5 h-[88px]">
                      <div
                        title={`Keluar: ${fmtRupiah(t.total_pengeluaran)}`}
                        className={`w-[45%] rounded-t-sm transition-all duration-500 cursor-default ${isActive ? "bg-red-400" : "bg-red-200"}`}
                        style={{ height: `${spendH}px` }}
                      />
                      <div
                        title={`Masuk: ${fmtRupiah(t.total_pemasukan)}`}
                        className={`w-[45%] rounded-t-sm transition-all duration-500 cursor-default ${isActive ? "bg-emerald-400" : "bg-emerald-200"}`}
                        style={{ height: `${incomeH}px` }}
                      />
                    </div>
                    <span className={`text-[9px] font-medium ${isActive ? "text-slate-700" : "text-slate-400"}`}>
                      {MONTH_NAMES[t.bulan - 1]}
                    </span>
                  </div>
                );
              });
            })()}
          </div>

          <div className="flex items-center gap-4 mt-3 text-[10px] text-slate-400">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-red-300 inline-block" /> Pengeluaran</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-emerald-300 inline-block" /> Pemasukan</span>
          </div>
        </div>
      )}

    </div>
  );
}

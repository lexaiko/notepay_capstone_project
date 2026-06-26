"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ScanLine, Plus } from "lucide-react";
import SummaryCards       from "@/components/dashboard/SummaryCards";
import SpendingChart      from "@/components/dashboard/SpendingChart";
import RecentTransactions from "@/components/dashboard/RecentTransactions";
import {
  apiGetDashboardSummary,
  apiGetTrend,
  apiGetByCategory,
  apiGetTransactions,
} from "@/lib/api";
import type { DashboardSummary, TrendPoint, CategoryBreakdown, Transaction } from "@/lib/api";

export default function DashboardPage() {
  const [summary,      setSummary]      = useState<DashboardSummary | null>(null);
  const [trend,        setTrend]        = useState<TrendPoint[]>([]);
  const [breakdown,    setBreakdown]    = useState<CategoryBreakdown | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    const now   = new Date();
    const bulan = now.getMonth() + 1;
    const tahun = now.getFullYear();

    Promise.allSettled([
      apiGetDashboardSummary(bulan, tahun),
      apiGetTrend(5),
      apiGetByCategory(bulan, tahun),
      apiGetTransactions({ limit: 6 }),
    ]).then(([s, t, b, tx]) => {
      if (s.status  === "fulfilled") setSummary(s.value);
      if (t.status  === "fulfilled") setTrend(t.value);
      if (b.status  === "fulfilled") setBreakdown(b.value);
      if (tx.status === "fulfilled") setTransactions(tx.value.transactions);
      setLoading(false);
    });
  }, []);

  const now   = new Date();
  const label = now.toLocaleDateString("id-ID", { month: "long", year: "numeric" });

  return (
    <div className="space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="bg-gradient-to-br from-[#0F172B] to-emerald-600 rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-3 shadow-sm shadow-slate-900/20">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-xs sm:text-sm text-emerald-100 mt-0.5">Ringkasan keuangan {label}</p>
        </div>
        <Link href="/scan"
          className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-3 sm:px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shrink-0 backdrop-blur-sm">
          <ScanLine className="w-4 h-4" />
          <span className="hidden sm:inline">Scan Struk</span>
        </Link>
      </div>

      {/* Summary cards */}
      <SummaryCards summary={summary} loading={loading} />

      {/* Charts */}
      <SpendingChart trend={trend} breakdown={breakdown} loading={loading} />

      {/* Budget progress + recent tx */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Budget progress */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Budget Bulanan</h3>
            <Link href="/settings#budget" className="text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1 font-medium">
              <Plus className="w-3.5 h-3.5" /> Atur Budget
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between">
                    <div className="h-3 w-28 bg-slate-100 rounded animate-pulse" />
                    <div className="h-3 w-8 bg-slate-100 rounded animate-pulse" />
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full animate-pulse" />
                </div>
              ))}
            </div>
          ) : (summary?.budget_usage ?? []).length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-400 mb-3">Belum ada budget ditetapkan</p>
              <Link href="/settings" className="text-xs text-emerald-600 font-medium hover:text-emerald-700">
                Atur budget →
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {(summary?.budget_usage ?? []).map((b) => {
                const pct     = Math.min(100, b.percent);
                const warning = pct >= 80;
                return (
                  <div key={b.category}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-600 font-medium truncate max-w-[140px]">{b.category}</span>
                      <span className={warning ? "text-red-500 font-medium" : "text-slate-400"}>{pct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className={`h-2 rounded-full transition-all ${warning ? "bg-red-400" : "bg-emerald-500"}`}
                        style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex justify-between text-xs mt-1 text-slate-400">
                      <span>{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(b.spent)}</span>
                      <span>dari {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(b.budget)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent transactions — 2/3 width */}
        <div className="lg:col-span-2">
          <RecentTransactions transactions={transactions} loading={loading} />
        </div>
      </div>
    </div>
  );
}

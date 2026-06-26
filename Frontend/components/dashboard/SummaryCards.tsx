import { TrendingUp, TrendingDown, Wallet, ShoppingBag } from "lucide-react";
import type { DashboardSummary } from "@/lib/api";

const fmt = (v: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);

interface Props {
  summary: DashboardSummary | null;
  loading: boolean;
}

export default function SummaryCards({ summary, loading }: Props) {
  const cards = [
    {
      label:      "Saldo Bulan Ini",
      value:      summary ? fmt(summary.saldo) : "—",
      sub:        summary ? `${summary.bulan}/${summary.tahun}` : "",
      changeType: (summary?.saldo ?? 0) >= 0 ? "up" as const : "down" as const,
      icon:       Wallet,
      iconBg:     "bg-emerald-50",
      iconColor:  "text-emerald-600",
    },
    {
      label:      "Total Pendapatan",
      value:      summary ? fmt(summary.total_pemasukan) : "—",
      sub:        summary ? `Bulan ${summary.bulan}/${summary.tahun}` : "",
      changeType: "neutral" as const,
      icon:       TrendingUp,
      iconBg:     "bg-blue-50",
      iconColor:  "text-blue-600",
    },
    {
      label:      "Total Pengeluaran",
      value:      summary ? fmt(summary.total_pengeluaran) : "—",
      sub:        summary ? `${summary.jumlah_transaksi} transaksi` : "",
      changeType: "down" as const,
      icon:       TrendingDown,
      iconBg:     "bg-red-50",
      iconColor:  "text-red-500",
    },
    {
      label:      "Budget Terpakai",
      value:      summary && summary.total_budget > 0
        ? `${Math.round((summary.total_pengeluaran / summary.total_budget) * 100)}%`
        : "—",
      sub:        summary && summary.total_budget > 0 ? `dari ${fmt(summary.total_budget)}` : "Belum ada budget",
      changeType: "neutral" as const,
      icon:       ShoppingBag,
      iconBg:     "bg-purple-50",
      iconColor:  "text-purple-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label}
            className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 flex flex-col gap-3 sm:gap-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-medium text-slate-500 leading-snug">{card.label}</span>
              <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl ${card.iconBg} flex items-center justify-center shrink-0`}>
                <Icon className={`w-4 h-4 ${card.iconColor}`} />
              </div>
            </div>
            <div>
              {loading
                ? <div className="h-7 w-32 bg-slate-100 rounded-lg animate-pulse" />
                : <p className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight">{card.value}</p>
              }
              <p className={`text-xs mt-1 font-medium ${card.changeType === "up" ? "text-emerald-600" : card.changeType === "down" ? "text-red-500" : "text-slate-400"}`}>
                {card.changeType === "up" && "↑ "}
                {card.changeType === "down" && "↓ "}
                {loading ? "" : card.sub}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

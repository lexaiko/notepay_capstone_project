import { ShoppingBag, Coffee, Home, HeartPulse, Zap, Shirt, Package, Receipt } from "lucide-react";
import Link from "next/link";
import type { Transaction } from "@/lib/api";

const ICONS: Record<string, { icon: React.ElementType; bg: string; color: string }> = {
  "Makanan & Minuman":      { icon: Coffee,      bg: "bg-amber-50",   color: "text-amber-500" },
  "Kebersihan & Perawatan": { icon: ShoppingBag, bg: "bg-blue-50",    color: "text-blue-500" },
  "Rumah Tangga":           { icon: Home,        bg: "bg-orange-50",  color: "text-orange-500" },
  "Kesehatan & Farmasi":    { icon: HeartPulse,  bg: "bg-pink-50",    color: "text-pink-500" },
  "Elektronik & Pulsa":     { icon: Zap,         bg: "bg-purple-50",  color: "text-purple-500" },
  "Pakaian & Aksesori":     { icon: Shirt,       bg: "bg-indigo-50",  color: "text-indigo-500" },
  "Lain-lain":              { icon: Package,     bg: "bg-slate-100",  color: "text-slate-500" },
};
const DEFAULT_ICON = { icon: Receipt, bg: "bg-slate-100", color: "text-slate-500" };

const fmt = (v: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

interface Props {
  transactions: Transaction[];
  loading:      boolean;
}

export default function RecentTransactions({ transactions, loading }: Props) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
        <div>
          <h3 className="font-semibold text-slate-900">Transaksi Terbaru</h3>
          <p className="text-xs text-slate-400 mt-0.5">Hasil scan struk otomatis</p>
        </div>
        <Link href="/transactions" className="text-xs text-emerald-600 font-medium hover:text-emerald-700 transition-colors">
          Lihat semua →
        </Link>
      </div>

      <div className="divide-y divide-slate-50">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3.5">
              <div className="w-9 h-9 rounded-xl bg-slate-100 animate-pulse shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 w-32 bg-slate-100 rounded animate-pulse" />
                <div className="h-3 w-20 bg-slate-100 rounded animate-pulse" />
              </div>
              <div className="h-3.5 w-20 bg-slate-100 rounded animate-pulse" />
            </div>
          ))
        ) : transactions.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-2xl mb-2">📭</p>
            <p className="text-sm text-slate-500">Belum ada transaksi</p>
            <Link href="/scan" className="mt-3 inline-block text-xs text-emerald-600 font-medium hover:text-emerald-700">
              Scan struk pertama →
            </Link>
          </div>
        ) : (
          transactions.map((tx) => {
            const { icon: Icon, bg, color } = ICONS[tx.kategori] ?? DEFAULT_ICON;
            return (
              <div key={tx.id} className="flex items-center gap-3 px-4 sm:px-5 py-3 sm:py-3.5 hover:bg-slate-50/60 transition-colors">
                <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-4 h-4 ${color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{tx.nama_toko ?? "—"}</p>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    <span className="hidden sm:inline">{fmtDate(tx.tanggal)}</span>
                    <span className="sm:hidden">{tx.kategori}</span>
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-slate-900">-{fmt(tx.total)}</p>
                  <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full hidden sm:inline">
                    {tx.kategori}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

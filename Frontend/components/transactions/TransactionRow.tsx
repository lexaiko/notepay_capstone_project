import { ShoppingBag, Coffee, Home, HeartPulse, Zap, Shirt, Package, Receipt } from "lucide-react";
import type { Transaction } from "@/lib/api";

// Sinkron dengan 7 kategori AI model
const ICONS: Record<string, { icon: React.ElementType; bg: string; color: string }> = {
  "Makanan & Minuman":    { icon: Coffee,      bg: "bg-amber-50",   color: "text-amber-500" },
  "Kebersihan & Perawatan": { icon: ShoppingBag, bg: "bg-blue-50",    color: "text-blue-500" },
  "Rumah Tangga":         { icon: Home,        bg: "bg-orange-50",  color: "text-orange-500" },
  "Kesehatan & Farmasi":  { icon: HeartPulse,  bg: "bg-pink-50",    color: "text-pink-500" },
  "Elektronik & Pulsa":   { icon: Zap,         bg: "bg-purple-50",  color: "text-purple-500" },
  "Pakaian & Aksesori":   { icon: Shirt,       bg: "bg-indigo-50",  color: "text-indigo-500" },
  "Lain-lain":            { icon: Package,     bg: "bg-slate-100",  color: "text-slate-500" },
};
const DEFAULT_ICON = { icon: Receipt, bg: "bg-slate-100", color: "text-slate-500" };

const formatRupiah  = (v: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);

const formatTanggal = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

interface Props {
  transaction: Transaction;
  onClick: () => void;
}

export default function TransactionRow({ transaction: tx, onClick }: Props) {
  const { icon: Icon, bg, color } = ICONS[tx.kategori] ?? DEFAULT_ICON;
  const itemCount = tx.items?.length ?? 0;

  return (
    <button onClick={onClick}
      className="w-full flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3 sm:py-3.5 hover:bg-slate-50/70 transition-colors text-left group">
      <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-900 truncate">{tx.nama_toko ?? "—"}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-slate-400">{formatTanggal(tx.tanggal)}</span>
          {itemCount > 0 && <><span className="text-xs text-slate-300">·</span><span className="text-xs text-slate-400">{itemCount} item</span></>}
        </div>
      </div>

      <div className="text-right shrink-0">
        <p className="text-sm font-bold text-slate-900 group-hover:text-slate-700">
          -{formatRupiah(tx.total)}
        </p>
        <span className="text-xs font-medium px-2 py-0.5 rounded-full mt-0.5 inline-block bg-emerald-50 text-emerald-600">
          {tx.kategori}
        </span>
      </div>
    </button>
  );
}

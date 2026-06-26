"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import type { TrendPoint, CategoryBreakdown } from "@/lib/api";

const CATEGORY_COLORS: Record<string, string> = {
  "Makanan & Minuman":      "#f59e0b",
  "Kebersihan & Perawatan": "#3b82f6",
  "Rumah Tangga":           "#f97316",
  "Kesehatan & Farmasi":    "#ec4899",
  "Elektronik & Pulsa":     "#8b5cf6",
  "Pakaian & Aksesori":     "#6366f1",
  "Lain-lain":              "#94a3b8",
};

const fmt = (v: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-100 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {fmt(p.value)}</p>
      ))}
    </div>
  );
};

interface Props {
  trend:     TrendPoint[];
  breakdown: CategoryBreakdown | null;
  loading:   boolean;
}

export default function SpendingChart({ trend, breakdown, loading }: Props) {
  const pieData = (breakdown?.breakdown ?? []).map((b) => ({
    name:  b.category,
    value: b.amount,
    color: CATEGORY_COLORS[b.category] ?? "#94a3b8",
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Area chart — tren pengeluaran vs pendapatan */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-semibold text-slate-900">Tren Keuangan</h3>
            <p className="text-xs text-slate-400 mt-0.5">Pendapatan vs Pengeluaran</p>
          </div>
          <span className="text-xs bg-slate-100 text-slate-500 px-3 py-1 rounded-full">{trend.length} bulan</span>
        </div>

        {loading ? (
          <div className="h-[220px] bg-slate-50 rounded-xl animate-pulse" />
        ) : trend.length === 0 ? (
          <div className="h-[220px] flex items-center justify-center">
            <p className="text-sm text-slate-400">Belum ada data tren</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trend} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradPendapatan" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradPengeluaran" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(1)}jt`} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={40} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="total_pemasukan"   name="Pendapatan"   stroke="#3b82f6" strokeWidth={2} fill="url(#gradPendapatan)" />
              <Area type="monotone" dataKey="total_pengeluaran" name="Pengeluaran"  stroke="#10b981" strokeWidth={2} fill="url(#gradPengeluaran)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Pie chart — kategori pengeluaran */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="font-semibold text-slate-900">Kategori Pengeluaran</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {breakdown ? `${breakdown.bulan}/${breakdown.tahun}` : "Bulan ini"}
          </p>
        </div>

        {loading ? (
          <div className="h-[160px] bg-slate-50 rounded-xl animate-pulse" />
        ) : pieData.length === 0 ? (
          <div className="h-[160px] flex items-center justify-center">
            <p className="text-sm text-slate-400">Belum ada data</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(v) => [fmt(Number(v)), "Pengeluaran"]}
                contentStyle={{ borderRadius: "12px", border: "1px solid #f1f5f9", fontSize: "12px" }} />
            </PieChart>
          </ResponsiveContainer>
        )}

        <div className="space-y-2 mt-2">
          {pieData.slice(0, 5).map((item) => (
            <div key={item.name} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600 truncate max-w-[130px]">{item.name}</span>
              </div>
              <span className="text-slate-800 font-medium">{fmt(item.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Plus, TrendingUp, Pencil, Trash2, ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import type { IncomeEntry } from "./IncomeClient";

const ITEMS_PER_PAGE = 5;

const KATEGORI_COLORS: Record<string, { bg: string; text: string }> = {
  "Gaji Utama":      { bg: "bg-emerald-50", text: "text-emerald-700" },
  "Freelance":       { bg: "bg-blue-50",    text: "text-blue-700"    },
  "Investasi":       { bg: "bg-violet-50",  text: "text-violet-700"  },
  "Bonus":           { bg: "bg-amber-50",   text: "text-amber-700"   },
  "Usaha Sampingan": { bg: "bg-rose-50",    text: "text-rose-700"    },
  "Lainnya":         { bg: "bg-slate-100",  text: "text-slate-600"   },
};

const formatRupiah = (v: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

interface Props {
  entries:        IncomeEntry[];
  prevMonthTotal: number | null;   // null = belum ada data bulan lalu
  onAdd:          () => void;
  onEdit:         (entry: IncomeEntry) => void;
  onDelete:       (id: string) => void;
}

export default function IncomeList({ entries, prevMonthTotal, onAdd, onEdit, onDelete }: Props) {
  const [page, setPage] = useState(1);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const totalPages  = Math.ceil(entries.length / ITEMS_PER_PAGE);
  const paginated   = entries.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const totalIncome = entries.reduce((acc, e) => acc + e.jumlah, 0);

  // MoM comparison — dari data API bulan lalu
  const hasPrevData   = prevMonthTotal !== null && prevMonthTotal > 0;
  const changePercent = hasPrevData
    ? ((totalIncome - prevMonthTotal!) / prevMonthTotal!) * 100
    : 0;
  const isUp = changePercent >= 0;

  const confirmDelete = (id: string) => {
    setDeleteConfirm(id);
  };

  const doDelete = () => {
    if (deleteConfirm) {
      onDelete(deleteConfirm);
      setDeleteConfirm(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Page header + Summary card digabung */}
      <div className="bg-gradient-to-br from-[#0F172B] to-emerald-600 rounded-2xl p-5 sm:p-6 shadow-sm shadow-slate-900/20">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Pendapatan</h1>
            <p className="text-sm text-emerald-100 mt-0.5">Kelola semua sumber pendapatanmu</p>
          </div>
          <button onClick={onAdd} className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white text-sm font-medium px-3 sm:px-4 py-2.5 rounded-xl transition-colors backdrop-blur-sm shrink-0">
            <Plus className="w-4 h-4" /><span className="hidden sm:inline">Tambah</span>
          </button>
        </div>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-emerald-100 text-sm font-medium mb-1">Total Pendapatan</p>
            <p className="text-2xl sm:text-3xl font-bold tracking-tight">{formatRupiah(totalIncome)}</p>
            <p className="text-emerald-200 text-xs mt-1.5">Periode: Mei 2026 · {entries.length} sumber</p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            {hasPrevData ? (
              <div className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                isUp ? "bg-white/20 text-white" : "bg-red-500/30 text-red-100"
              }`}>
                <ArrowUpRight className={`w-3 h-3 ${!isUp ? "rotate-180" : ""}`} />
                {Math.abs(changePercent).toFixed(1)}% vs bulan lalu
              </div>
            ) : (
              <div className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/20 text-white">
                Data bulan ini
              </div>
            )}
          </div>
        </div>

        {/* Mini breakdown */}
        <div className="mt-5 pt-5 border-t border-white/20 grid grid-cols-3 gap-4 text-center">
          {[
            { label: "Gaji & Bonus", value: entries.filter(e => ["Gaji Utama","Bonus"].includes(e.kategori)).reduce((a,e)=>a+e.jumlah,0) },
            { label: "Freelance",    value: entries.filter(e => ["Freelance","Usaha Sampingan"].includes(e.kategori)).reduce((a,e)=>a+e.jumlah,0) },
            { label: "Investasi",    value: entries.filter(e => e.kategori === "Investasi").reduce((a,e)=>a+e.jumlah,0) },
          ].map((item) => (
            <div key={item.label}>
              <p className="text-base font-bold">{formatRupiah(item.value)}</p>
              <p className="text-emerald-200 text-xs mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Table card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {/* Table header */}
        <div className="px-5 py-4 border-b border-slate-50 flex items-center justify-between">
          <h2 className="font-bold text-slate-800 text-sm">Daftar Pendapatan Terbaru</h2>
          <span className="text-xs text-slate-400">{entries.length} entri total</span>
        </div>

        {entries.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-3xl mb-3">💰</p>
            <p className="font-semibold text-slate-700">Belum ada pendapatan</p>
            <p className="text-sm text-slate-400 mt-1 mb-4">Mulai tambahkan sumber pendapatanmu</p>
            <button
              onClick={onAdd}
              className="bg-slate-900 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-slate-800 transition-colors"
            >
              + Tambah Pertama
            </button>
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Kategori</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Tanggal</th>
                    <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Jumlah</th>
                    <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {paginated.map((entry) => {
                    const color = KATEGORI_COLORS[entry.kategori] ?? KATEGORI_COLORS["Lainnya"];
                    return (
                      <tr key={entry.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full ${color.bg} ${color.text}`}>
                            {entry.kategori}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="text-sm text-slate-500">{formatDate(entry.tanggal)}</p>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <p className="text-sm font-semibold text-emerald-600">{formatRupiah(entry.jumlah)}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-center gap-1.5 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => onEdit(entry)}
                              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-600 flex items-center justify-center text-slate-500 transition-colors"
                              title="Edit"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => confirmDelete(entry.id)}
                              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-600 flex items-center justify-center text-slate-500 transition-colors"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-5 py-3.5 border-t border-slate-50 flex items-center justify-between">
                <p className="text-xs text-slate-400">
                  Menampilkan <strong className="text-slate-600">{(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min(page * ITEMS_PER_PAGE, entries.length)}</strong> dari{" "}
                  <strong className="text-slate-600">{entries.length}</strong> entri
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                        p === page
                          ? "bg-slate-900 text-white"
                          : "text-slate-500 hover:bg-slate-100"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full">
            <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="font-bold text-slate-900 mb-1">Hapus Pendapatan?</h3>
            <p className="text-sm text-slate-500 mb-5">
              Data pendapatan ini akan dihapus permanen dan tidak bisa dikembalikan.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-slate-200 text-slate-700 text-sm font-medium py-2.5 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={doDelete}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

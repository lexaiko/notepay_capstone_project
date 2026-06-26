"use client";

import { useState, useMemo, useEffect } from "react";
import { Search, Filter, Download, ScanLine, ChevronDown } from "lucide-react";
import Link from "next/link";
import TransactionRow from "./TransactionRow";
import TransactionDetail from "./TransactionDetail";
import { apiGetTransactions, apiGetTransaction, apiDeleteTransaction } from "@/lib/api";
import type { Transaction } from "@/lib/api";

// Kategori sinkron dengan AI model dan backend
const KATEGORI_LIST = [
  "Semua",
  "Makanan & Minuman",
  "Kebersihan & Perawatan",
  "Rumah Tangga",
  "Kesehatan & Farmasi",
  "Elektronik & Pulsa",
  "Pakaian & Aksesori",
  "Lain-lain",
];

const formatRupiah = (v: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);

export default function TransactionsClient() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState<string | null>(null);
  const [search, setSearch]             = useState("");
  const [kategori, setKategori]         = useState("Semua");
  const [sortBy, setSortBy]             = useState<"tanggal" | "total">("tanggal");
  const [selected, setSelected]         = useState<Transaction | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const { transactions: data } = await apiGetTransactions({ limit: 100 });
        setTransactions(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat transaksi");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSelectTransaction = async (tx: Transaction) => {
    setSelected(tx);
    setLoadingDetail(true);
    try {
      const detail = await apiGetTransaction(tx.id);
      setSelected(detail);
    } catch {
      // biarkan data dari list tetap tampil
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleUpdate = (updated: Transaction) => {
    setTransactions((prev) => prev.map((t) => t.id === updated.id ? { ...t, ...updated } : t));
    setSelected(updated);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus transaksi ini?")) return;
    try {
      await apiDeleteTransaction(id);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menghapus");
    }
  };

  const filtered = useMemo(() => {
    return transactions
      .filter((t) => {
        const q          = search.toLowerCase();
        const matchSearch = !q || (t.nama_toko ?? "").toLowerCase().includes(q) || t.kategori.toLowerCase().includes(q);
        const matchKat   = kategori === "Semua" || t.kategori === kategori;
        return matchSearch && matchKat;
      })
      .sort((a, b) =>
        sortBy === "tanggal"
          ? new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()
          : b.total - a.total
      );
  }, [transactions, search, kategori, sortBy]);

  const totalFiltered = filtered.reduce((acc, t) => acc + t.total, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <span className="w-8 h-8 border-2 border-slate-200 border-t-slate-700 rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <p className="text-slate-500">{error}</p>
        <button onClick={() => window.location.reload()} className="text-sm text-emerald-600 font-medium">Coba lagi</button>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#0F172B] to-emerald-600 rounded-2xl p-5 flex items-center justify-between gap-3 shadow-sm shadow-slate-900/20">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Riwayat Transaksi</h1>
          <p className="text-sm text-emerald-100 mt-0.5">
            {transactions.length} transaksi · {formatRupiah(transactions.reduce((a, t) => a + t.total, 0))}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/scan" className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-sm font-medium px-3 sm:px-3.5 py-2 rounded-xl transition-colors backdrop-blur-sm">
            <ScanLine className="w-4 h-4" /><span className="hidden sm:inline">Scan Baru</span>
          </Link>
        </div>
      </div>

      {/* Filter bar */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-4 py-3.5 flex flex-col sm:flex-row gap-2.5 items-center">
        <div className="relative flex-1 w-full group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama toko atau kategori..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-transparent rounded-xl outline-none transition-all duration-200 placeholder:text-slate-400 text-slate-800 focus:bg-white focus:border-slate-300 focus:ring-2 focus:ring-slate-100" />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs">✕</button>}
        </div>

        <div className="hidden sm:block w-px h-5 bg-slate-200 shrink-0" />

        <div className="relative w-full sm:w-auto sm:shrink-0">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          <select value={kategori} onChange={(e) => setKategori(e.target.value)}
            className="pl-8 pr-8 py-2.5 text-sm bg-slate-50 border border-transparent rounded-xl outline-none appearance-none cursor-pointer w-full sm:min-w-44 text-slate-700 font-medium focus:bg-white focus:border-slate-300 focus:ring-2 focus:ring-slate-100 transition-all">
            {KATEGORI_LIST.map((k) => <option key={k}>{k}</option>)}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>

        <div className="relative w-full sm:w-auto sm:shrink-0">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as "tanggal" | "total")}
            className="pl-3.5 pr-8 py-2.5 text-sm bg-slate-50 border border-transparent rounded-xl outline-none appearance-none cursor-pointer w-full sm:min-w-32 text-slate-700 font-medium focus:bg-white focus:border-slate-300 focus:ring-2 focus:ring-slate-100 transition-all">
            <option value="tanggal">Terbaru</option>
            <option value="total">Terbesar</option>
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {(search || kategori !== "Semua") && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-slate-500">
            Menampilkan <strong className="text-slate-800">{filtered.length}</strong> transaksi
            {kategori !== "Semua" && <> · <span className="text-emerald-600">{kategori}</span></>}
            {search && <> · &ldquo;{search}&rdquo;</>}
          </p>
          <p className="font-semibold text-slate-700">{formatRupiah(totalFiltered)}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-2xl mb-2">🔍</p>
            <p className="font-semibold text-slate-700">Tidak ada transaksi</p>
            <p className="text-sm text-slate-400 mt-1">
              {transactions.length === 0 ? "Mulai dengan scan struk pertamamu!" : "Coba ubah filter atau kata kunci pencarian"}
            </p>
            {transactions.length === 0 && (
              <Link href="/scan" className="mt-4 inline-flex items-center gap-2 bg-slate-900 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-slate-800 transition-colors">
                <ScanLine className="w-4 h-4" /> Scan Struk Pertama
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {filtered.map((tx) => (
              <TransactionRow key={tx.id} transaction={tx} onClick={() => handleSelectTransaction(tx)} />
            ))}
          </div>
        )}
      </div>

      {selected && (
        <TransactionDetail
          transaction={selected}
          loadingDetail={loadingDetail}
          onClose={() => setSelected(null)}
          onDelete={handleDelete}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  );
}

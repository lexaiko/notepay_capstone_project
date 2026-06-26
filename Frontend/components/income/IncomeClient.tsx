"use client";

import { useState, useEffect } from "react";
import IncomeList from "./IncomeList";
import IncomeForm from "./IncomeForm";
import { apiGetIncomes, apiCreateIncome, apiUpdateIncome, apiDeleteIncome } from "@/lib/api";
import type { Income } from "@/lib/api";

export type { Income as IncomeEntry };
export type IncomeView = "list" | "form";

export default function IncomeClient() {
  const [view,           setView]           = useState<IncomeView>("list");
  const [editTarget,     setEditTarget]     = useState<Income | null>(null);
  const [entries,        setEntries]        = useState<Income[]>([]);
  const [prevMonthTotal, setPrevMonthTotal] = useState<number | null>(null);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const now       = new Date();
        const bulan     = now.getMonth() + 1;
        const tahun     = now.getFullYear();
        const prevDate  = new Date(tahun, now.getMonth() - 1, 1);
        const prevBulan = prevDate.getMonth() + 1;
        const prevTahun = prevDate.getFullYear();

        const [current, previous] = await Promise.all([
          apiGetIncomes({ bulan, tahun }),
          apiGetIncomes({ bulan: prevBulan, tahun: prevTahun }),
        ]);

        setEntries(current);
        setPrevMonthTotal(previous.reduce((s, i) => s + i.jumlah, 0));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat data pendapatan");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const refetch = async () => {
    const now       = new Date();
    const bulan     = now.getMonth() + 1;
    const tahun     = now.getFullYear();
    const prevDate  = new Date(tahun, now.getMonth() - 1, 1);
    const [current, previous] = await Promise.all([
      apiGetIncomes({ bulan, tahun }),
      apiGetIncomes({ bulan: prevDate.getMonth() + 1, tahun: prevDate.getFullYear() }),
    ]);
    setEntries(current);
    setPrevMonthTotal(previous.reduce((s, i) => s + i.jumlah, 0));
  };

  const handleSave = async (data: Omit<Income, "id" | "bulan" | "tahun" | "created_at" | "updated_at">) => {
    try {
      if (editTarget) {
        await apiUpdateIncome(editTarget.id, {
          sumber:   data.sumber,
          kategori: data.kategori,
          jumlah:   data.jumlah,
          tanggal:  data.tanggal,
        });
      } else {
        await apiCreateIncome({
          sumber:   data.sumber,
          kategori: data.kategori,
          jumlah:   data.jumlah,
          tanggal:  data.tanggal,
        });
      }
      // Re-fetch dari server untuk konfirmasi data tersimpan
      await refetch();
      setEditTarget(null);
      setView("list");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menyimpan pendapatan");
    }
  };

  const handleEdit   = (entry: Income) => { setEditTarget(entry); setView("form"); };
  const handleDelete = async (id: string) => {
    if (!confirm("Hapus pendapatan ini?")) return;
    try {
      await apiDeleteIncome(id);
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menghapus pendapatan");
    }
  };
  const handleAdd    = () => { setEditTarget(null); setView("form"); };
  const handleCancel = () => { setEditTarget(null); setView("list"); };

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

  if (view === "form") {
    return <IncomeForm initial={editTarget} onSave={handleSave} onCancel={handleCancel} />;
  }

  return (
    <IncomeList
      entries={entries}
      prevMonthTotal={prevMonthTotal}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  );
}

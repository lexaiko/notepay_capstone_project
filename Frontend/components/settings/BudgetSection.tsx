"use client";

import { useState, useEffect } from "react";
import { Target, Save } from "lucide-react";
import { apiGetBudgets, apiSetBudget, apiDeleteBudget } from "@/lib/api";

const CATEGORIES = [
  "Makanan & Minuman",
  "Kebersihan & Perawatan",
  "Rumah Tangga",
  "Kesehatan & Farmasi",
  "Elektronik & Pulsa",
  "Pakaian & Aksesori",
  "Lain-lain",
];

const fmtDisplay = (v: string) =>
  v.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export default function BudgetSection() {
  const now   = new Date();
  const bulan = now.getMonth() + 1;
  const tahun = now.getFullYear();

  const [amounts,  setAmounts]  = useState<Record<string, string>>({});
  const [budgetIds, setBudgetIds] = useState<Record<string, string>>({});
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [saved,    setSaved]    = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  useEffect(() => {
    apiGetBudgets(bulan, tahun)
      .then((data) => {
        const amt: Record<string, string> = {};
        const ids: Record<string, string> = {};
        data.forEach((b) => { amt[b.category] = String(b.amount); ids[b.category] = b.id; });
        setAmounts(amt);
        setBudgetIds(ids);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSaveAll = async () => {
    setSaving(true);
    setError(null);
    try {
      await Promise.all(
        CATEGORIES.map(async (cat) => {
          const raw    = amounts[cat] ?? "";
          const amount = Number(raw.replace(/\D/g, "")) || 0;
          if (amount > 0) {
            await apiSetBudget({ category: cat, amount, bulan, tahun });
          } else if (budgetIds[cat]) {
            await apiDeleteBudget(budgetIds[cat]);
          }
        })
      );
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan budget");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-6 flex justify-center">
        <span className="w-5 h-5 border-2 border-slate-200 border-t-slate-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div id="budget" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
      <h2 className="font-bold text-slate-900 flex items-center gap-2">
        <Target className="w-4 h-4 text-slate-500" /> Budget Bulanan
      </h2>
      <p className="text-xs text-slate-400 -mt-2">
        Batas pengeluaran per kategori · Bulan ini ({String(bulan).padStart(2,"0")}/{tahun})
      </p>

      {error && (
        <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
      )}

      <div className="space-y-3">
        {CATEGORIES.map((cat) => {
          const raw = amounts[cat] ?? "";
          return (
            <div key={cat} className="flex items-center gap-3">
              <label className="text-sm text-slate-700 w-44 shrink-0">{cat}</label>
              <div className="flex-1 flex items-center rounded-xl border border-slate-200 bg-white overflow-hidden focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-50 transition-all">
                <span className="px-2.5 py-2 text-xs font-bold text-slate-400 border-r border-slate-100 bg-slate-50 shrink-0">Rp</span>
                <input
                  value={fmtDisplay(raw)}
                  onChange={(e) => setAmounts((p) => ({ ...p, [cat]: e.target.value.replace(/\D/g, "") }))}
                  inputMode="numeric"
                  placeholder="0"
                  className="flex-1 px-3 py-2 text-sm text-slate-900 outline-none bg-white placeholder:text-slate-400"
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-slate-400">Kosongkan field untuk menghapus budget kategori tersebut</p>

      <button
        onClick={handleSaveAll}
        disabled={saving}
        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
          saved ? "bg-emerald-500 text-white" : "bg-slate-900 hover:bg-slate-800 text-white"
        } disabled:opacity-60`}
      >
        {saving
          ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          : <Save className="w-4 h-4" />
        }
        {saved ? "✓ Tersimpan!" : saving ? "Menyimpan..." : "Simpan Budget"}
      </button>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Save, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { apiGetBudgets, apiGetCategories, apiSetBudget, apiDeleteBudget } from "@/lib/api";
import type { Budget } from "@/lib/api";

const MONTHS = ["Januari","Februari","Maret","April","Mei","Juni",
                "Juli","Agustus","September","Oktober","November","Desember"];

const fmt = (v: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);

const fmtDisplay = (raw: string) =>
  raw.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export default function BudgetClient() {
  const now   = new Date();
  const [bulan, setBulan] = useState(now.getMonth() + 1);
  const [tahun, setTahun] = useState(now.getFullYear());

  const [budgets,    setBudgets]    = useState<Budget[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string; color: string }[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [saving,     setSaving]     = useState<string | null>(null);  // category name yang sedang disave

  // Form state per-kategori: { [categoryName]: amountRaw string }
  const [amounts, setAmounts] = useState<Record<string, string>>({});

  // ── Fetch ────────────────────────────────────────────
  const load = async (b = bulan, t = tahun) => {
    setLoading(true);
    try {
      const [cats, budg] = await Promise.all([
        apiGetCategories(),
        apiGetBudgets(b, t),
      ]);
      // Hanya tampilkan 7 kategori AI model, deduplicate, urutkan sesuai urutan AI
      const AI_CATEGORIES = [
        "Makanan & Minuman", "Kebersihan & Perawatan", "Rumah Tangga",
        "Kesehatan & Farmasi", "Elektronik & Pulsa", "Pakaian & Aksesori", "Lain-lain",
      ];
      const filtered = AI_CATEGORIES
        .map((name) => cats.find((c) => c.name === name))
        .filter(Boolean) as typeof cats;
      setCategories(filtered);
      setBudgets(budg);

      // Pre-fill amounts dari budget yang sudah ada
      const filled: Record<string, string> = {};
      budg.forEach((bud) => { filled[bud.category] = String(bud.amount); });
      setAmounts(filled);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);  // eslint-disable-line

  const changeMonth = (delta: number) => {
    let b = bulan + delta;
    let t = tahun;
    if (b > 12) { b = 1;  t++; }
    if (b < 1)  { b = 12; t--; }
    setBulan(b);
    setTahun(t);
    load(b, t);
  };

  // ── Save budget satu kategori ──────────────────────
  const handleSave = async (categoryName: string) => {
    const raw = amounts[categoryName];
    const amount = Number(raw?.replace(/\D/g, "") ?? 0);
    if (!amount) return;

    setSaving(categoryName);
    try {
      const result = await apiSetBudget({ category: categoryName, amount, bulan, tahun });
      setBudgets((prev) => {
        const exists = prev.find((b) => b.category === categoryName);
        if (exists) return prev.map((b) => b.category === categoryName ? { ...b, ...result } : b);
        return [...prev, result];
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menyimpan budget");
    } finally {
      setSaving(null);
    }
  };

  // ── Delete budget ──────────────────────────────────
  const handleDelete = async (categoryName: string) => {
    const bud = budgets.find((b) => b.category === categoryName);
    if (!bud) return;
    if (!confirm(`Hapus budget "${categoryName}"?`)) return;
    try {
      await apiDeleteBudget(bud.id);
      setBudgets((prev) => prev.filter((b) => b.category !== categoryName));
      setAmounts((prev) => { const n = { ...prev }; delete n[categoryName]; return n; });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menghapus budget");
    }
  };

  const totalBudget = budgets.reduce((s, b) => s + (Number(b.amount) || 0), 0);
  const totalSpent  = budgets.reduce((s, b) => s + (Number(b.spent)  || 0), 0);

  return (
    <div className="max-w-3xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Kelola Budget</h1>
          <p className="text-sm text-slate-400 mt-0.5">Set batas pengeluaran per kategori</p>
        </div>

        {/* Month navigator */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl shadow-sm px-2 py-1.5">
          <button onClick={() => changeMonth(-1)} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
            <ChevronLeft className="w-4 h-4 text-slate-500" />
          </button>
          <span className="text-sm font-semibold text-slate-700 px-2 min-w-[120px] text-center">
            {MONTHS[bulan - 1]} {tahun}
          </span>
          <button onClick={() => changeMonth(1)} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
            <ChevronRight className="w-4 h-4 text-slate-500" />
          </button>
        </div>
      </div>

      {/* Summary */}
      {budgets.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Total Budget",     value: totalBudget,              color: "text-slate-900" },
            { label: "Terpakai",         value: totalSpent,               color: "text-red-500"   },
            { label: "Sisa",             value: totalBudget - totalSpent, color: "text-emerald-600" },
          ].map((item) => (
            <div key={item.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
              <p className={`text-base sm:text-lg font-bold ${item.color}`}>{fmt(item.value)}</p>
              <p className="text-xs text-slate-400 mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Category list */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900 text-sm">Budget per Kategori</h2>
          <span className="text-xs text-slate-400">{MONTHS[bulan - 1]} {tahun}</span>
        </div>

        {loading ? (
          <div className="py-12 flex items-center justify-center">
            <span className="w-6 h-6 border-2 border-slate-200 border-t-slate-600 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {categories.map((cat) => {
              const existing = budgets.find((b) => b.category === cat.name);
              const raw      = amounts[cat.name] ?? "";
              const amount   = Number(raw.replace(/\D/g, "")) || 0;
              const isSaving = saving === cat.name;
              const pct      = existing ? Math.min(100, Number(existing.percent) || 0) : 0;
              const over     = pct >= 80;

              return (
                <div key={cat.name} className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    {/* Color dot */}
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />

                    {/* Category name + progress */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-semibold text-slate-800">{cat.name}</span>
                        {existing && (
                          <span className={`text-xs font-medium ${over ? "text-red-500" : "text-slate-400"}`}>
                            {fmt(existing.spent)} / {fmt(existing.amount)}
                          </span>
                        )}
                      </div>

                      {/* Progress bar (hanya kalau sudah ada budget) */}
                      {existing && (
                        <div className="w-full bg-slate-100 rounded-full h-1.5 mb-3">
                          <div
                            className={`h-1.5 rounded-full transition-all ${over ? "bg-red-400" : "bg-emerald-500"}`}
                            style={{ width: `${pct}%`, backgroundColor: over ? undefined : cat.color }}
                          />
                        </div>
                      )}

                      {/* Input amount */}
                      <div className="flex items-center gap-2">
                        <div className="flex-1 flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-50 transition-all">
                          <span className="px-3 py-2 text-xs font-bold text-slate-500 border-r border-slate-200 bg-slate-50 shrink-0">Rp</span>
                          <input
                            value={fmtDisplay(raw)}
                            onChange={(e) => setAmounts((prev) => ({ ...prev, [cat.name]: e.target.value.replace(/\D/g, "") }))}
                            onKeyDown={(e) => e.key === "Enter" && handleSave(cat.name)}
                            inputMode="numeric"
                            placeholder="0"
                            className="flex-1 px-3 py-2 text-sm font-semibold text-slate-900 outline-none bg-white placeholder:text-slate-400"
                          />
                        </div>

                        {/* Save button */}
                        <button
                          onClick={() => handleSave(cat.name)}
                          disabled={!amount || isSaving}
                          className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-medium px-3 py-2 rounded-xl transition-colors shrink-0"
                        >
                          {isSaving
                            ? <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            : <Save className="w-3.5 h-3.5" />
                          }
                          {existing ? "Update" : "Set"}
                        </button>

                        {/* Delete button */}
                        {existing && (
                          <button
                            onClick={() => handleDelete(cat.name)}
                            className="p-2 rounded-xl border border-red-200 text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors shrink-0"
                            title="Hapus budget"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 text-sm text-blue-700">
        <p className="font-semibold mb-1">💡 Tips</p>
        <ul className="space-y-1 text-xs text-blue-600">
          <li>• Isi jumlah lalu tekan <strong>Set</strong> atau Enter untuk menyimpan</li>
          <li>• Budget berlaku untuk bulan {MONTHS[bulan - 1]} {tahun}</li>
          <li>• Progress bar muncul setelah ada transaksi di kategori tersebut</li>
          <li>• Bar merah = pengeluaran sudah melebihi 80% budget</li>
        </ul>
      </div>
    </div>
  );
}

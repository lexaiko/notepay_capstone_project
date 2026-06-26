"use client";

import { useState } from "react";
import { CheckCircle, RotateCcw, Pencil, Plus, Trash2 } from "lucide-react";
import type { OcrResult } from "./ScanClient";

// Kategori resmi dari AI model — harus sinkron dengan backend
const KATEGORI_OPTIONS = [
  "Makanan & Minuman",
  "Kebersihan & Perawatan",
  "Rumah Tangga",
  "Kesehatan & Farmasi",
  "Elektronik & Pulsa",
  "Pakaian & Aksesori",
  "Lain-lain",
];

interface Props {
  result: OcrResult;
  imagePreview: string;
  onConfirm: (edited: OcrResult) => void;
  onRetry: () => void;
}

export default function OcrConfirmForm({ result, imagePreview, onConfirm, onRetry }: Props) {
  const [form, setForm]             = useState<OcrResult>({ ...result });
  const [editingItem, setEditingItem] = useState<number | null>(null);

  const updateField = <K extends keyof OcrResult>(key: K, val: OcrResult[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const updateItem = (idx: number, val: string) =>
    setForm((f) => { const items = [...f.line_item]; items[idx] = val; return { ...f, line_item: items }; });

  const addItem = () =>
    setForm((f) => ({ ...f, line_item: [...f.line_item, ""] }));

  const removeItem = (idx: number) =>
    setForm((f) => ({ ...f, line_item: f.line_item.filter((_, i) => i !== idx) }));

  const fmtDisplay = (raw: string) =>
    raw.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  const fmtRupiah = (raw: string) => {
    const n = Number(raw.replace(/\D/g, ""));
    if (!n) return "";
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Gambar struk */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="bg-slate-50 flex items-center justify-center min-h-48 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imagePreview} alt="Struk" className="max-h-72 object-contain rounded-lg" />
          </div>
          <div className="p-4 border-t border-slate-50">
            <p className="text-xs text-slate-400 text-center">Cocokkan data di kanan dengan struk ini</p>
          </div>
        </div>

        {/* Form konfirmasi */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Konfirmasi Data</h3>
              <p className="text-xs text-slate-400 mt-0.5">Koreksi jika ada yang tidak sesuai</p>
            </div>
            <span className="text-xs bg-emerald-50 text-emerald-700 font-semibold px-2.5 py-1 rounded-full border border-emerald-100">
              ✓ Terdeteksi
            </span>
          </div>

          {/* Nama toko */}
          <Field label="Nama Toko" required>
            <input value={form.nama_toko} onChange={(e) => updateField("nama_toko", e.target.value)}
              className="input" placeholder="Nama toko / merchant" />
          </Field>

          {/* Tanggal */}
          <Field label="Tanggal & Waktu">
            <input value={form.tanggal_waktu} onChange={(e) => updateField("tanggal_waktu", e.target.value)}
              className="input" placeholder="DD/MM/YYYY HH:mm" />
          </Field>

          {/* Kategori — sinkron dengan AI model */}
          <Field label="Kategori" required>
            <select value={form.kategori} onChange={(e) => updateField("kategori", e.target.value)} className="input">
              {KATEGORI_OPTIONS.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </Field>

          {/* Total */}
          <Field label="Total Belanja" required>
            <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden transition-all duration-200 focus-within:ring-2 focus-within:ring-emerald-100 focus-within:border-emerald-400">
              <div className="flex items-center px-3 py-2.5 border-r border-slate-300 bg-slate-100 shrink-0">
                <span className="text-xs font-bold text-slate-600 tracking-wide">Rp</span>
              </div>
              <input
                value={fmtDisplay(form.total_belanja)}
                onChange={(e) => updateField("total_belanja", e.target.value.replace(/\D/g, ""))}
                className="flex-1 px-3 py-2.5 text-sm font-semibold text-slate-900 bg-white outline-none placeholder:text-slate-400"
                placeholder="0" inputMode="numeric" />
              {form.total_belanja && (
                <span className="px-3 text-xs font-semibold text-emerald-600 shrink-0">
                  {fmtRupiah(form.total_belanja)}
                </span>
              )}
            </div>
          </Field>
        </div>
      </div>

      {/* Item belanja */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-slate-900">Item Belanja</h3>
            <p className="text-xs text-slate-400 mt-0.5">{form.line_item.length} item terdeteksi</p>
          </div>
          <button onClick={addItem}
            className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 hover:text-emerald-700 border border-emerald-200 hover:border-emerald-300 px-3 py-1.5 rounded-lg transition-colors">
            <Plus className="w-3.5 h-3.5" /> Tambah Item
          </button>
        </div>

        <div className="space-y-2">
          {form.line_item.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 group">
              <span className="text-xs text-slate-400 w-5 shrink-0 text-right">{idx + 1}.</span>
              {editingItem === idx ? (
                <input autoFocus value={item} onChange={(e) => updateItem(idx, e.target.value)}
                  onBlur={() => setEditingItem(null)} onKeyDown={(e) => e.key === "Enter" && setEditingItem(null)}
                  className="flex-1 text-sm border border-emerald-300 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-emerald-200" />
              ) : (
                <span className="flex-1 text-sm text-slate-700 bg-slate-50 rounded-lg px-3 py-1.5 truncate">
                  {item || <span className="text-slate-400 italic">kosong</span>}
                </span>
              )}
              <button onClick={() => setEditingItem(idx)}
                className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-slate-600 transition-all">
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => removeItem(idx)}
                className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-red-500 transition-all">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={onRetry}
          className="flex items-center justify-center gap-2 border border-slate-200 text-slate-600 text-sm font-medium px-5 py-3 rounded-xl hover:bg-slate-50 transition-colors">
          <RotateCcw className="w-4 h-4" /> Scan Ulang
        </button>
        <button onClick={() => onConfirm(form)} disabled={!form.nama_toko || !form.total_belanja || !form.kategori}
          className="flex-1 flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-sm font-medium px-5 py-3 rounded-xl transition-colors">
          <CheckCircle className="w-4 h-4" /> Simpan Transaksi
        </button>
      </div>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

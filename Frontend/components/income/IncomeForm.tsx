"use client";

import { useState } from "react";
import { ArrowLeft, Save, Tag, Calendar, User } from "lucide-react";
import type { Income } from "@/lib/api";

const KATEGORI_OPTIONS = [
  "Gaji Utama",
  "Freelance",
  "Investasi",
  "Bonus",
  "Usaha Sampingan",
  "Lainnya",
];

const fmtDisplay = (raw: string) =>
  raw.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const fmtRupiah = (raw: string) => {
  const n = Number(raw.replace(/\D/g, ""));
  if (!n) return "";
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
};

// Format singkat untuk preview: 1.500.000 → "1,5 jt", 2.000.000.000 → "2 M"
const fmtCompact = (n: number) => {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1).replace(".0", "")} M`;
  if (n >= 1_000_000)     return `${(n / 1_000_000).toFixed(1).replace(".0", "")} jt`;
  if (n >= 1_000)         return `${(n / 1_000).toFixed(0)} rb`;
  return `Rp ${n}`;
};

type SaveData = Omit<Income, "id" | "bulan" | "tahun" | "created_at" | "updated_at">;

interface Props {
  initial:   Income | null;
  onSave:    (data: SaveData) => void;
  onCancel:  () => void;
}

export default function IncomeForm({ initial, onSave, onCancel }: Props) {
  const [sumber,    setSumber]    = useState(initial?.sumber   ?? "");
  const [kategori,  setKategori]  = useState(initial?.kategori ?? "Gaji Utama");
  const [tanggal,   setTanggal]   = useState(initial?.tanggal  ?? new Date().toISOString().split("T")[0]);
  const [jumlahRaw, setJumlahRaw] = useState(initial ? String(initial.jumlah) : "");
  const [errors,    setErrors]    = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!sumber.trim())                    e.sumber  = "Sumber pendapatan wajib diisi";
    if (!jumlahRaw || Number(jumlahRaw) === 0) e.jumlah = "Jumlah pendapatan wajib diisi";
    if (!tanggal)                          e.tanggal = "Tanggal wajib diisi";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSave({ sumber: sumber.trim(), kategori, tanggal, jumlah: Number(jumlahRaw) });
  };

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div>
        <button onClick={onCancel}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-3 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar
        </button>
        <h1 className="text-2xl font-bold text-slate-900">
          {initial ? "Edit Pendapatan" : "Tambah Pendapatan"}
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          {initial ? "Perbarui informasi sumber pendapatanmu" : "Catat sumber pemasukan baru ke dalam laporan keuanganmu"}
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6">

        {/* Jumlah */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">Jumlah Pendapatan</label>
          <div className={`flex items-center rounded-2xl border-2 bg-slate-50 overflow-hidden transition-all duration-200 focus-within:bg-white focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-50 ${errors.jumlah ? "border-red-300" : "border-slate-200"}`}>
            <div className="flex items-center gap-1.5 px-4 py-4 border-r-2 border-slate-200 bg-white shrink-0">
              <span className="text-sm font-bold text-slate-500 tracking-wide">Rp</span>
            </div>
            <input value={fmtDisplay(jumlahRaw)}
              onChange={(e) => { setJumlahRaw(e.target.value.replace(/\D/g, "")); if (errors.jumlah) setErrors((p) => ({ ...p, jumlah: "" })); }}
              inputMode="numeric" placeholder="0"
              className="flex-1 min-w-0 px-4 py-4 text-2xl font-bold text-slate-900 bg-transparent outline-none placeholder:text-slate-300" />
            {jumlahRaw && Number(jumlahRaw) > 0 && (
              <span className="px-3 text-xs font-semibold text-emerald-600 shrink-0 whitespace-nowrap">
                {fmtCompact(Number(jumlahRaw))}
              </span>
            )}
          </div>
          {errors.jumlah && <p className="text-xs text-red-500">{errors.jumlah}</p>}
        </div>

        <div className="border-t border-slate-100" />

        {/* Sumber */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <User className="w-4 h-4 text-slate-400" /> Nama Sumber
          </label>
          <input value={sumber} onChange={(e) => { setSumber(e.target.value); if (errors.sumber) setErrors((p) => ({ ...p, sumber: "" })); }}
            placeholder="Contoh: PT Teknologi Nusantara / Freelance Desain"
            className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 ${errors.sumber ? "border-red-300" : "border-slate-300"}`} />
          {errors.sumber && <p className="text-xs text-red-500">{errors.sumber}</p>}
        </div>

        {/* Kategori */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Tag className="w-4 h-4 text-slate-400" /> Kategori
          </label>
          <div className="grid grid-cols-3 gap-2">
            {KATEGORI_OPTIONS.map((k) => (
              <button key={k} type="button" onClick={() => setKategori(k)}
                className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all border ${kategori === k ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-400 hover:bg-white"}`}>
                {k}
              </button>
            ))}
          </div>
        </div>

        {/* Tanggal */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Calendar className="w-4 h-4 text-slate-400" /> Tanggal Penerimaan
          </label>
          <input type="date" value={tanggal}
            onChange={(e) => { setTanggal(e.target.value); if (errors.tanggal) setErrors((p) => ({ ...p, tanggal: "" })); }}
            className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm font-medium text-slate-900 outline-none transition-all focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 ${errors.tanggal ? "border-red-300 focus:ring-red-100 focus:border-red-300" : "border-slate-300"}`} />
          {errors.tanggal && <p className="text-xs text-red-500">{errors.tanggal}</p>}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={handleSubmit}
          className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all shadow-sm shadow-emerald-100">
          <Save className="w-4 h-4" />
          {initial ? "Simpan Perubahan" : "Simpan Pendapatan"}
        </button>
        <button onClick={onCancel} className="text-sm text-slate-500 hover:text-slate-700 font-medium transition-colors px-4 py-3">
          Batal dan Kembali
        </button>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { X, Trash2, Pencil, Save, RotateCcw } from "lucide-react";
import type { Transaction } from "@/lib/api";
import { apiUpdateTransaction } from "@/lib/api";

const KATEGORI_OPTIONS = [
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

const formatTanggal = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

const fmtDisplay = (v: string) =>
  v.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");

interface Props {
  transaction:    Transaction;
  loadingDetail?: boolean;
  onClose:        () => void;
  onDelete:       (id: string) => void;
  onUpdate:       (updated: Transaction) => void;
}

export default function TransactionDetail({
  transaction: tx,
  loadingDetail = false,
  onClose,
  onDelete,
  onUpdate,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const [form, setForm] = useState({
    nama_toko: tx.nama_toko ?? "",
    tanggal:   tx.tanggal,
    total:     String(tx.total),
    kategori:  tx.kategori,
    notes:     tx.notes ?? "",
  });

  const startEdit = () => {
    setForm({
      nama_toko: tx.nama_toko ?? "",
      tanggal:   tx.tanggal,
      total:     String(tx.total),
      kategori:  tx.kategori,
      notes:     tx.notes ?? "",
    });
    setError(null);
    setEditing(true);
  };

  const cancelEdit = () => { setEditing(false); setError(null); };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const updated = await apiUpdateTransaction(tx.id, {
        nama_toko: form.nama_toko || undefined,
        tanggal:   form.tanggal,
        total:     Number(form.total.replace(/\D/g, "")) || 0,
        kategori:  form.kategori,
        notes:     form.notes || undefined,
      });
      onUpdate(updated);
      setEditing(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan perubahan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={!editing ? onClose : undefined} />

      <div className="fixed right-0 top-0 bottom-0 w-full sm:w-96 bg-white shadow-2xl z-50 flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900">
            {editing ? "Edit Transaksi" : "Detail Transaksi"}
          </h3>
          <div className="flex items-center gap-1">
            {!editing && (
              <button onClick={startEdit}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors text-slate-500"
                title="Edit transaksi">
                <Pencil className="w-4 h-4" />
              </button>
            )}
            <button onClick={editing ? cancelEdit : onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors">
              {editing
                ? <RotateCcw className="w-4 h-4 text-slate-500" />
                : <X className="w-4 h-4 text-slate-500" />
              }
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">

          {editing ? (
            /* ── Edit mode ────────────────────────────── */
            <div className="space-y-4">
              {error && (
                <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
              )}

              <Field label="Nama Toko">
                <input
                  value={form.nama_toko}
                  onChange={(e) => setForm((f) => ({ ...f, nama_toko: e.target.value }))}
                  placeholder="Nama toko / merchant"
                  className="input"
                />
              </Field>

              <Field label="Tanggal">
                <input
                  type="date"
                  value={form.tanggal}
                  onChange={(e) => setForm((f) => ({ ...f, tanggal: e.target.value }))}
                  className="input"
                />
              </Field>

              <Field label="Kategori">
                <select
                  value={form.kategori}
                  onChange={(e) => setForm((f) => ({ ...f, kategori: e.target.value }))}
                  className="input"
                >
                  {KATEGORI_OPTIONS.map((k) => <option key={k}>{k}</option>)}
                </select>
              </Field>

              <Field label="Total Belanja">
                <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-emerald-100 focus-within:border-emerald-400 transition-all">
                  <span className="px-3 py-2.5 text-xs font-bold text-slate-500 border-r border-slate-200 bg-slate-50 shrink-0">Rp</span>
                  <input
                    value={fmtDisplay(form.total)}
                    onChange={(e) => setForm((f) => ({ ...f, total: e.target.value.replace(/\D/g, "") }))}
                    inputMode="numeric"
                    placeholder="0"
                    className="flex-1 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none bg-white"
                  />
                </div>
              </Field>

              <Field label="Catatan (opsional)">
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Tambahkan catatan..."
                  rows={3}
                  className="input resize-none"
                />
              </Field>
            </div>

          ) : (
            /* ── View mode ────────────────────────────── */
            <>
              {/* Hero card */}
              <div className="bg-slate-50 rounded-2xl p-4 text-center">
                <p className="text-xs text-slate-400 mb-1">{tx.kategori}</p>
                <p className="text-lg font-bold text-slate-900 mb-1">{tx.nama_toko ?? "—"}</p>
                <p className="text-3xl font-bold text-slate-900">{formatRupiah(tx.total)}</p>
                <p className="text-xs text-slate-400 mt-2">{formatTanggal(tx.tanggal)}</p>
              </div>

              {/* Item list */}
              {loadingDetail && (
                <div className="space-y-2">
                  <div className="h-3 w-24 bg-slate-100 rounded animate-pulse" />
                  {[1,2,3].map((i) => (
                    <div key={i} className="h-8 bg-slate-50 rounded-lg animate-pulse" />
                  ))}
                </div>
              )}
              {!loadingDetail && tx.items && tx.items.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
                    Item Belanja ({tx.items.length})
                  </p>
                  <div className="space-y-2">
                    {tx.items.map((item, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-md bg-slate-100 text-xs text-slate-500 flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <span className="text-sm text-slate-700 leading-snug">
                            {typeof item === "string" ? item : item.text}
                          </span>
                          {typeof item === "object" && item.category && (
                            <span className="ml-2 text-xs text-slate-400">({item.category})</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {!loadingDetail && (!tx.items || tx.items.length === 0) && tx.receipt_id && (
                <p className="text-sm text-slate-400 italic">Tidak ada item terdeteksi</p>
              )}

              {/* Metadata */}
              <div className="bg-slate-50 rounded-xl p-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">ID Transaksi</span>
                  <span className="text-slate-700 font-mono text-xs">{tx.id.slice(0, 8).toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Metode input</span>
                  <span className="text-slate-700">{tx.receipt_id ? "Scan OCR" : "Manual"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Jumlah item</span>
                  <span className="text-slate-700">{tx.items?.length ?? 0} item</span>
                </div>
                {tx.notes && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Catatan</span>
                    <span className="text-slate-700 text-right max-w-[180px] truncate">{tx.notes}</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-100 space-y-2">
          {editing ? (
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
            >
              {saving
                ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <Save className="w-3.5 h-3.5" />
              }
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          ) : (
            <button onClick={() => onDelete(tx.id)}
              className="w-full flex items-center justify-center gap-2 border border-red-200 text-red-500 text-sm font-medium py-2.5 rounded-xl hover:bg-red-50 transition-colors">
              <Trash2 className="w-3.5 h-3.5" /> Hapus Transaksi
            </button>
          )}
        </div>
      </div>

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid #cbd5e1;
          background: white;
          padding: 0.625rem 0.875rem;
          font-size: 0.875rem;
          color: #0f172a;
          outline: none;
          transition: all 0.15s;
        }
        .input:focus {
          border-color: #34d399;
          box-shadow: 0 0 0 2px #d1fae5;
        }
      `}</style>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

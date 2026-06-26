"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Shield, LogOut, Save } from "lucide-react";
import { apiGetProfile, apiUpdateProfile, apiLogout, getRefreshToken } from "@/lib/api";
import BudgetSection from "@/components/settings/BudgetSection";

export default function SettingsPage() {
  const router = useRouter();
  const [nama,          setNama]          = useState("");
  const [email,         setEmail]         = useState("");
  const [avatarInitial, setAvatarInitial] = useState("?");
  const [memberSince,   setMemberSince]   = useState("");
  const [saved,         setSaved]         = useState(false);
  const [saving,        setSaving]        = useState(false);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState<string | null>(null);

  useEffect(() => {
    apiGetProfile()
      .then((u) => {
        setNama(u.name);
        setEmail(u.email);
        setAvatarInitial(u.name.charAt(0).toUpperCase());
        setMemberSince(new Date(u.created_at).toLocaleDateString("id-ID", { month: "long", year: "numeric" }));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    try {
      await apiUpdateProfile({ name: nama });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan perubahan");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    if (!confirm("Keluar dari akun?")) return;
    await apiLogout(getRefreshToken());
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <span className="w-8 h-8 border-2 border-slate-200 border-t-slate-700 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pengaturan</h1>
        <p className="text-sm text-slate-400 mt-0.5">Kelola profil dan preferensi akunmu</p>
      </div>

      {/* Avatar section */}
      <div className="bg-gradient-to-br from-[#0F172B] to-emerald-600 rounded-2xl p-5 flex items-center gap-4 shadow-sm shadow-slate-900/20">
        <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-white font-bold text-2xl shrink-0">
          {avatarInitial}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white">{nama}</p>
          <p className="text-sm text-emerald-100">{email}</p>
          {memberSince && <p className="text-xs text-emerald-200 mt-0.5">Member sejak {memberSince}</p>}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600">{error}</div>
      )}

      {/* Profil form */}
      <div id="profil" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <User className="w-4 h-4 text-slate-500" /> Profil
        </h2>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Nama Lengkap</label>
          <input value={nama} onChange={(e) => setNama(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-50" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email</label>
          <input value={email} disabled
            className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-500 cursor-not-allowed" />
          <p className="text-xs text-slate-400 mt-1">Email tidak bisa diubah</p>
        </div>
      </div>

      {/* Keamanan */}
      <div id="keamanan" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <Shield className="w-4 h-4 text-slate-500" /> Keamanan
        </h2>
        <p className="text-sm text-slate-500">Untuk ganti password, gunakan menu Profil → Ganti Password.</p>
      </div>

      {/* Budget */}
      <BudgetSection />

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={handleSave} disabled={saving}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium transition-all ${saved ? "bg-emerald-500 text-white" : "bg-slate-900 hover:bg-slate-800 text-white"} disabled:opacity-60`}>
          {saving
            ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <Save className="w-4 h-4" />
          }
          {saved ? "✓ Tersimpan!" : saving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>

        <button onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 font-medium transition-colors">
          <LogOut className="w-4 h-4" /> Keluar dari Akun
        </button>
      </div>
    </div>
  );
}


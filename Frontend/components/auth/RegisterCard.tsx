"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, User, Wallet, ArrowRight, CheckCircle } from "lucide-react";
import { apiRegister } from "@/lib/api";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-100 pl-10 pr-4 py-3 text-sm text-slate-900 outline-none transition-all focus:bg-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-50 placeholder:text-slate-400";

export default function RegisterCard() {
  const router = useRouter();
  const [showPass, setShowPass]       = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed]           = useState(false);
  const [name, setName]               = useState("");
  const [email, setEmail]             = useState("");
  const [password, setPassword]       = useState("");
  const [confirm, setConfirm]         = useState("");
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirm) { setError("Konfirmasi password tidak cocok"); return; }
    if (password.length < 8)  { setError("Password minimal 8 karakter"); return; }
    if (!/(?=.*[A-Z])(?=.*\d)/.test(password)) { setError("Password harus ada huruf besar dan angka"); return; }
    setLoading(true);
    try {
      await apiRegister(name, email, password);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registrasi gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm">
      <div className="flex flex-col items-center mb-8">
        <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center shadow-lg shadow-slate-900/20 mb-4">
          <Wallet className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Buat Akun NotePay</h1>
        <p className="text-sm text-slate-500 mt-1">Gratis selamanya, mulai dalam 1 menit</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 p-6">
        <div className="bg-slate-100 rounded-xl p-1 flex mb-6">
          <Link href="/login"    className="flex-1 py-2.5 text-sm text-slate-400 hover:text-slate-600 text-center font-medium transition-colors">Masuk</Link>
          <Link href="/register" className="flex-1 bg-white text-slate-900 rounded-lg py-2.5 text-sm font-semibold text-center shadow-sm">Daftar</Link>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block mb-1.5 text-xs font-semibold text-slate-600 uppercase tracking-wide">Nama Lengkap</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                placeholder="Nama kamu" required className={inputClass} />
            </div>
          </div>

          <div>
            <label className="block mb-1.5 text-xs font-semibold text-slate-600 uppercase tracking-wide">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="kamu@email.com" required className={inputClass} />
            </div>
          </div>

          <div>
            <label className="block mb-1.5 text-xs font-semibold text-slate-600 uppercase tracking-wide">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 karakter, ada huruf besar & angka" required className={`${inputClass} pr-11`} />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block mb-1.5 text-xs font-semibold text-slate-600 uppercase tracking-wide">Konfirmasi Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input type={showConfirm ? "text" : "password"} value={confirm} onChange={(e) => setConfirm(e.target.value)}
                placeholder="Ulangi password" required className={`${inputClass} pr-11`} />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer select-none" onClick={() => setAgreed(!agreed)}>
            <button type="button"
              className={`mt-0.5 w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all ${agreed ? "bg-slate-900 border-slate-900" : "border-slate-300"}`}>
              {agreed && <CheckCircle className="w-3 h-3 text-white" />}
            </button>
            <span className="text-sm text-slate-500 leading-snug">
              Saya setuju dengan <span className="text-emerald-600 font-medium">Syarat & Ketentuan</span> NotePay
            </span>
          </label>

          <button type="submit" disabled={!agreed || loading}
            className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed active:scale-[0.98] text-white py-3 rounded-xl text-sm font-semibold transition-all shadow-sm mt-1">
            {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Buat Akun Sekarang</span><ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100" /></div>
          <div className="relative flex justify-center"><span className="bg-white px-3 text-xs text-slate-400">atau</span></div>
        </div>

        <p className="text-center text-sm text-slate-500">
          Sudah punya akun?{" "}
          <Link href="/login" className="text-emerald-600 font-semibold hover:text-emerald-700 transition-colors">Masuk →</Link>
        </p>
      </div>
    </div>
  );
}

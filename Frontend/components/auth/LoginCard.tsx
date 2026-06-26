"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, Wallet, ArrowRight } from "lucide-react";
import { apiLogin } from "@/lib/api";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-100 pl-10 pr-4 py-3 text-sm text-slate-900 outline-none transition-all focus:bg-white focus:border-emerald-400 focus:ring-2 focus:ring-emerald-50 placeholder:text-slate-400";

export default function LoginCard() {
  const router = useRouter();
  const [showPass, setShowPass]   = useState(false);
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [remember, setRemember]   = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiLogin(email, password, remember);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm">
      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center shadow-lg shadow-slate-900/20 mb-4">
          <Wallet className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Masuk ke NotePay</h1>
        <p className="text-sm text-slate-500 mt-1">Kelola keuanganmu dari satu tempat</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 p-6">
        {/* Tabs */}
        <div className="bg-slate-100 rounded-xl p-1 flex mb-6">
          <Link href="/login"    className="flex-1 bg-white text-slate-900 rounded-lg py-2.5 text-sm font-semibold text-center shadow-sm">Masuk</Link>
          <Link href="/register" className="flex-1 py-2.5 text-sm text-slate-400 hover:text-slate-600 text-center font-medium transition-colors">Daftar</Link>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Email */}
          <div>
            <label className="block mb-1.5 text-xs font-semibold text-slate-600 uppercase tracking-wide">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="kamu@email.com" required className={inputClass} />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block mb-1.5 text-xs font-semibold text-slate-600 uppercase tracking-wide">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" required className={`${inputClass} pr-11`} />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Options */}
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-slate-500 cursor-pointer select-none" onClick={() => setRemember(!remember)}>
              <div className="relative">
                <div className={`w-4 h-4 border-2 rounded transition-all ${remember ? "bg-slate-900 border-slate-900" : "border-slate-300"}`} />
              </div>
              Ingat saya
            </label>
            <Link href="/forgot-password" className="text-sm text-emerald-600 font-medium hover:text-emerald-700 transition-colors">
              Lupa password?
            </Link>
          </div>

          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 active:scale-[0.98] text-white py-3 rounded-xl text-sm font-semibold transition-all shadow-sm mt-2">
            {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Masuk Sekarang</span><ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100" /></div>
          <div className="relative flex justify-center"><span className="bg-white px-3 text-xs text-slate-400">atau</span></div>
        </div>

        <p className="text-center text-sm text-slate-500">
          Belum punya akun?{" "}
          <Link href="/register" className="text-emerald-600 font-semibold hover:text-emerald-700 transition-colors">Daftar gratis →</Link>
        </p>
      </div>
    </div>
  );
}

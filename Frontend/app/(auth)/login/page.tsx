import LoginCard from "@/components/auth/LoginCard";
import Link from "next/link";
import { Wallet, ScanLine, BarChart3, MessageCircle, ShieldCheck } from "lucide-react";

const features = [
  { icon: ScanLine,     text: "Scan struk otomatis dengan AI OCR"       },
  { icon: BarChart3,    text: "Dashboard pengeluaran & laporan bulanan"  },
  { icon: MessageCircle, text: "Chatbot AI saran keuangan personal"      },
  { icon: ShieldCheck,  text: "Data aman, tidak dikirim ke pihak ketiga" },
];

export default function LoginPage() {
  return (
    <main className="min-h-screen flex bg-slate-50">

      {/* ── Left panel — branding (hidden on mobile) ── */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 flex-col justify-between p-10 xl:p-14 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        </div>

        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 relative z-10">
          <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white">NotePay</span>
        </Link>

        {/* Main copy */}
        <div className="relative z-10 space-y-8">
          <div>
            <h2 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-4">
              Catat keuanganmu{" "}
              <span className="text-emerald-400">lebih cerdas</span>{" "}
              mulai hari ini
            </h2>
            <p className="text-slate-400 text-base leading-relaxed">
              Foto struk belanja, AI baca otomatis. Tidak perlu catat manual lagi.
            </p>
          </div>

          {/* Feature list */}
          <ul className="space-y-3.5">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-emerald-400" />
                </div>
                <span className="text-sm text-slate-300">{text}</span>
              </li>
            ))}
          </ul>

          {/* Social proof */}
          <div className="flex items-center gap-3 pt-2">
            <div className="flex -space-x-2">
              {[
                { l: "A", bg: "bg-pink-500"   },
                { l: "R", bg: "bg-blue-500"   },
                { l: "S", bg: "bg-amber-500"  },
                { l: "D", bg: "bg-emerald-500"},
              ].map(({ l, bg }, i) => (
                <div
                  key={i}
                  className={`w-8 h-8 rounded-full ${bg} border-2 border-slate-900 flex items-center justify-center text-xs font-bold text-white`}
                >
                  {l}
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400">
              <strong className="text-white">2.000+</strong> pengguna aktif
            </p>
          </div>
        </div>

        {/* Bottom */}
        <p className="text-xs text-slate-600 relative z-10">
          Coding Camp 2026 × DBS Foundation · CC26-PSU410
        </p>
      </div>

      {/* ── Right panel — form ── */}
      <div className="flex-1 flex flex-col">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-white">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-slate-900 flex items-center justify-center">
              <Wallet className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-slate-900">NotePay</span>
          </Link>
          <Link href="/register" className="text-xs font-medium text-emerald-600 hover:text-emerald-700">
            Belum punya akun? Daftar →
          </Link>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-5 py-10 relative overflow-hidden">
          {/* Subtle bg for mobile */}
          <div className="absolute inset-0 -z-10 lg:hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl opacity-60 translate-x-1/3 -translate-y-1/3" />
            <div className="absolute bottom-0 left-0 w-52 h-52 bg-blue-50 rounded-full blur-3xl opacity-50 -translate-x-1/3 translate-y-1/3" />
          </div>

          <LoginCard />
        </div>
      </div>

    </main>
  );
}

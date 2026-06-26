import Link from "next/link";
import { Wallet } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-100 py-10 px-5">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center">
                <Wallet className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-bold text-slate-900">NotePay</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
              Catatan keuangan otomatis dari foto struk. Dibuat untuk Gen Z Indonesia.
            </p>
            <p className="text-xs text-slate-400 mt-3">
              Coding Camp 2026 × DBS Foundation · Team CC26-PSU410
            </p>
          </div>

          {/* Links */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Navigasi</p>
            <ul className="space-y-2">
              {[
                { href: "#fitur",    label: "Fitur"       },
                { href: "#cara-kerja", label: "Cara Kerja" },
                { href: "/login",   label: "Masuk"       },
                { href: "/register", label: "Daftar Gratis" },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-slate-500 hover:text-slate-900 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tim */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Tim Pengembang</p>
            <ul className="space-y-1.5 text-sm text-slate-500">
              <li>Kresna Yuda · PM & AI Engineer</li>
              <li>Eko Bagus · AI Engineer</li>
              <li>Siti Novi · Front-End</li>
              <li>Ilham Arsalan · Back-End</li>
              <li>Najmi Hafizh · Fullstack</li>
              <li>Firdhania · Data Scientist</li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-slate-100 text-center sm:text-left">
          <p className="text-xs text-slate-400">
            © 2026 NotePay · Coding Camp powered by DBS Foundation
          </p>
          <a
            href="https://github.com/NeoCode29/notepay-capstone-frontend"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-slate-400 hover:text-slate-700 transition-colors"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}

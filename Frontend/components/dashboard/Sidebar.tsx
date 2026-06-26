"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ScanLine,
  Receipt,
  MessageCircle,
  Settings,
  LogOut,
  Wallet,
  TrendingUp,
  Sparkles,
  BarChart2,
  X,
} from "lucide-react";

const navItems = [
  { href: "/dashboard",    label: "Dashboard",   icon: LayoutDashboard },
  { href: "/scan",         label: "Scan Struk",  icon: ScanLine        },
  { href: "/transactions", label: "Transaksi",   icon: Receipt         },
  { href: "/income",       label: "Pendapatan",  icon: TrendingUp      },
  { href: "/reports",      label: "Laporan",     icon: BarChart2       },
  { href: "/insights",     label: "AI Insights", icon: Sparkles        },
  { href: "/chatbot",      label: "Chatbot AI",  icon: MessageCircle   },
];

const bottomItems = [
  { href: "/settings", label: "Pengaturan", icon: Settings },
];

interface Props {
  onClose?:   () => void;
  userName?:  string;
  userEmail?: string;
}

export default function Sidebar({ onClose, userName, userEmail }: Props) {
  const firstName = userName?.split(" ")[0] || "...";
  const pathname = usePathname();

  return (
    <aside className="w-64 h-full bg-white border-r border-slate-100 flex flex-col shrink-0">
      {/* Logo + close button (mobile) */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <Link href="/dashboard" className="flex items-center gap-3" onClick={onClose}>
          <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center">
            <Wallet className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold text-slate-900">NotePay</span>
        </Link>
        {/* Close button — mobile only */}
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Nav utama */}
      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                active
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="px-3 py-3 border-t border-slate-100 space-y-0.5">
        {bottomItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                active
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}

        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-50 hover:text-red-600 transition-all duration-200">
          <LogOut className="w-4 h-4 shrink-0" />
          Keluar
        </button>

        {/* User info */}
        <div className="flex items-center gap-3 px-3 py-3 mt-1 bg-slate-50 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-semibold text-sm shrink-0">
            {firstName[0]?.toUpperCase() || "?"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">{firstName}</p>
            <p className="text-xs text-slate-400 truncate">{userEmail || "..."}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

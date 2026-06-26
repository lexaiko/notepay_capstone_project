"use client";

import { Bell, Search, Menu } from "lucide-react";

interface Props {
  onMenuClick: () => void;
  userName?:   string;
}

export default function TopBar({ onMenuClick, userName }: Props) {
  const firstName = userName?.split(" ")[0] || "";
  const now = new Date();
  const greeting =
    now.getHours() < 12 ? "Selamat pagi" :
    now.getHours() < 17 ? "Selamat siang" : "Selamat malam";

  const dateStr = now.toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  return (
    <header className="bg-white border-b border-slate-100 px-4 sm:px-6 py-3 flex items-center justify-between shrink-0 gap-3">
      {/* Left: hamburger (mobile) + greeting */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Hamburger — mobile only */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl hover:bg-slate-100 transition-colors shrink-0"
          aria-label="Buka menu"
        >
          <Menu className="w-5 h-5 text-slate-600" />
        </button>

        <div className="min-w-0">
          <p className="text-xs text-slate-400 hidden sm:block truncate">{dateStr}</p>
          <h2 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
            {greeting}{firstName ? `, ${firstName}` : ""}! 👋
          </h2>
        </div>
      </div>

      {/* Right: search + notif + avatar */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Search — tablet+ */}
        <div className="relative hidden sm:block group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
          <input
            type="text"
            placeholder="Cari transaksi..."
            className="pl-9 pr-10 py-2 text-sm bg-slate-100 border border-transparent rounded-xl outline-none
                       transition-all duration-200
                       focus:bg-white focus:border-slate-300 focus:ring-2 focus:ring-slate-100 focus:w-60
                       w-44 placeholder:text-slate-400 text-slate-700"
          />
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 pointer-events-none group-focus-within:opacity-0 transition-opacity">
            <kbd className="text-[10px] bg-slate-200 text-slate-400 rounded px-1 py-0.5 font-mono leading-none">⌘K</kbd>
          </div>
        </div>

        {/* Notifikasi */}
        <button className="relative w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors">
          <Bell className="w-4 h-4 text-slate-600" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white" />
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-slate-200 hidden sm:block" />

        {/* Avatar */}
        <button className="flex items-center gap-2 pl-1 pr-2 sm:pr-3 py-1 rounded-xl hover:bg-slate-50 transition-colors">
          <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs shrink-0">
            {firstName ? firstName[0].toUpperCase() : "?"}
          </div>
          <span className="text-sm font-medium text-slate-700 hidden md:block">{firstName || "..."}</span>
        </button>
      </div>
    </header>
  );
}

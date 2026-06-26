"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

export type ScanPhase = "uploading" | "warming" | "analyzing" | "finishing";

interface Props {
  imagePreview: string;
  phase:        ScanPhase;
  elapsed:      number;   // detik yang sudah berlalu sejak mulai
}

const PHASE_CONFIG: Record<ScanPhase, {
  label:    string;
  sublabel: string;
  pct:      number;
  color:    string;
}> = {
  uploading: {
    label:    "Mengunggah foto struk...",
    sublabel: "Menyimpan gambar ke storage",
    pct:      15,
    color:    "bg-blue-500",
  },
  warming: {
    label:    "Mengaktifkan model AI...",
    sublabel: "Pertama kali bisa 30–60 detik (cold start HF Space)",
    pct:      40,
    color:    "bg-amber-500",
  },
  analyzing: {
    label:    "Menganalisis struk...",
    sublabel: "YOLO deteksi region · CRNN baca teks",
    pct:      80,
    color:    "bg-emerald-500",
  },
  finishing: {
    label:    "Menyusun hasil...",
    sublabel: "Klasifikasi kategori pengeluaran",
    pct:      95,
    color:    "bg-violet-500",
  },
};

const PHASE_ORDER: ScanPhase[] = ["uploading", "warming", "analyzing", "finishing"];

export default function ScanProgress({ imagePreview, phase, elapsed }: Props) {
  const [dots, setDots]   = useState(".");
  const currentIdx        = PHASE_ORDER.indexOf(phase);
  const { label, sublabel, pct, color } = PHASE_CONFIG[phase];

  // Animasi titik-titik "..."
  useEffect(() => {
    const t = setInterval(() => setDots((d) => d.length >= 3 ? "." : d + "."), 500);
    return () => clearInterval(t);
  }, []);

  const fmtElapsed = (s: number) => {
    if (s < 60) return `${s}d`;
    return `${Math.floor(s / 60)}m ${s % 60}d`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="grid grid-cols-1 sm:grid-cols-2">

        {/* Gambar struk + scan line */}
        <div className="relative bg-slate-50 flex items-center justify-center min-h-56 sm:min-h-72">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imagePreview} alt="Struk" className="max-h-72 max-w-full object-contain p-4" />

          {/* Scan line */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div
              className={`absolute left-4 right-4 h-0.5 transition-all duration-700 ${
                phase === "warming"
                  ? "bg-amber-400/70 shadow-[0_0_8px_2px_rgba(251,191,36,0.5)]"
                  : "bg-emerald-400/70 shadow-[0_0_8px_2px_rgba(52,211,153,0.5)]"
              }`}
              style={{ top: `${pct}%` }}
            />
          </div>

          {/* Cold start badge */}
          {phase === "warming" && elapsed >= 5 && (
            <div className="absolute bottom-3 left-3 right-3 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs text-amber-700">
              ⏳ Model AI sedang dimuat dari cloud — harap tunggu sebentar
            </div>
          )}
        </div>

        {/* Info panel */}
        <div className="p-6 flex flex-col justify-center gap-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs text-slate-400 mb-1">Memproses struk{dots}</p>
              <h3 className="text-lg font-bold text-slate-900">Proses AI</h3>
            </div>
            {elapsed > 0 && (
              <span className="shrink-0 text-xs text-slate-400 bg-slate-50 border border-slate-100 px-2 py-1 rounded-lg font-mono">
                {fmtElapsed(elapsed)}
              </span>
            )}
          </div>

          {/* Progress bar */}
          <div>
            <div className="flex justify-between text-xs text-slate-500 mb-2">
              <span className="font-medium text-slate-700">{label}</span>
              <span className="font-semibold">{pct}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div
                className={`h-2 rounded-full transition-all duration-700 ${color} ${phase === "warming" ? "animate-pulse" : ""}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">{sublabel}</p>
          </div>

          {/* Steps log */}
          <div className="space-y-2">
            {PHASE_ORDER.map((p, i) => {
              const done    = i < currentIdx;
              const active  = i === currentIdx;
              const pending = i > currentIdx;
              return (
                <div key={p} className="flex items-center gap-2 text-xs">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                    done    ? "bg-emerald-100 text-emerald-600" :
                    active  ? `${color.replace("bg-", "bg-").replace("500", "100")} text-slate-600` :
                              "bg-slate-100 text-slate-300"
                  }`}>
                    {done   ? "✓" :
                     active ? <Loader2 className="w-3 h-3 animate-spin" /> :
                              "·"}
                  </span>
                  <span className={
                    done    ? "text-slate-400 line-through" :
                    active  ? "text-slate-800 font-semibold" :
                              "text-slate-300"
                  }>
                    {PHASE_CONFIG[p].label.replace("...", "")}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Cold start warning */}
          {phase === "warming" && (
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-700 leading-relaxed">
              <strong>Kenapa lama?</strong> Model AI (HF Space) perlu dimuat dari cloud.
              Setelah aktif, proses berikutnya akan jauh lebih cepat.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

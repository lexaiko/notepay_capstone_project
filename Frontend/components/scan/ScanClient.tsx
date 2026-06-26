"use client";

import { useState, useCallback, useEffect, useRef, Fragment } from "react";
import { useRouter } from "next/navigation";
import { Camera, SealCheck, ClipboardText, CheckFat } from "@phosphor-icons/react";
import { RefreshCw, PenLine } from "lucide-react";
import UploadZone from "./UploadZone";
import ScanProgress, { type ScanPhase } from "./ScanProgress";
import OcrConfirmForm from "./OcrConfirmForm";
import { apiUploadReceipt, apiCallHfOcr, apiSaveOcrResult, apiCreateTransaction } from "@/lib/api";

export type ScanStep = "upload" | "processing" | "confirm" | "done";

export interface OcrResult {
  nama_toko:     string;
  tanggal_waktu: string;
  total_belanja: string;
  line_item:     string[];
  kategori:      string;
}

type ErrorType = "upload" | "ocr" | null;

// Hasil OCR kosong untuk manual input fallback
const EMPTY_OCR: OcrResult = {
  nama_toko:     "",
  tanggal_waktu: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, "/"),
  total_belanja: "",
  line_item:     [],
  kategori:      "Lain-lain",
};

export default function ScanClient() {
  const router = useRouter();

  const [step,         setStep]         = useState<ScanStep>("upload");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile,    setImageFile]    = useState<File | null>(null);
  const [ocrResult,    setOcrResult]    = useState<OcrResult | null>(null);
  const [receiptId,    setReceiptId]    = useState<string | null>(null);

  const [error,        setError]        = useState<string | null>(null);
  const [errorType,    setErrorType]    = useState<ErrorType>(null);
  const [retryCount,   setRetryCount]   = useState(0);
  const [saveWarning,  setSaveWarning]  = useState<string | null>(null);

  // ── Progress ──────────────────────────────────────────
  const [scanPhase, setScanPhase] = useState<ScanPhase>("uploading");
  const [elapsed,   setElapsed]   = useState(0);
  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef    = useRef<number>(0);

  const startTimer = () => {
    startRef.current = Date.now();
    setElapsed(0);
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);
  };
  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  useEffect(() => () => stopTimer(), []);

  // warming → analyzing setelah 3 detik
  useEffect(() => {
    if (scanPhase !== "warming") return;
    const t = setTimeout(() => setScanPhase("analyzing"), 3000);
    return () => clearTimeout(t);
  }, [scanPhase]);

  // ── Jalankan OCR (bisa di-retry tanpa re-upload) ──────
  const runOcr = useCallback(async (file: File, rId: string) => {
    setError(null);
    setErrorType(null);
    setScanPhase("warming");
    startTimer();

    try {
      const ocr = await apiCallHfOcr(file);
      setScanPhase("finishing");
      stopTimer();

      // Simpan ke backend — await agar ocr_results terisi sebelum user confirm
      setSaveWarning(null);
      await apiSaveOcrResult(rId, ocr).catch((e) => {
        const msg = e instanceof Error ? e.message : "Unknown error";
        console.warn("[OCR Save] Gagal:", msg);
        setSaveWarning(`⚠️ Gagal simpan ke server: ${msg}`);
      });

      // Map ke shape frontend
      const kategori = Object.entries(ocr.kategori_summary ?? {})
        .sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Lain-lain";

      setOcrResult({
        nama_toko:     ocr.nama_toko    ?? "",
        tanggal_waktu: ocr.tanggal_waktu ?? "",
        total_belanja: String(Math.round(ocr.total_parsed ?? 0)),
        line_item:     ocr.line_item    ?? [],
        kategori,
      });

      setTimeout(() => setStep("confirm"), 600);

    } catch (err) {
      stopTimer();
      const msg = err instanceof Error ? err.message : "Gagal menghubungi AI";
      setError(msg);
      setErrorType("ocr");
      setStep("processing"); // tetap di processing agar retry mudah
    }
  }, []);

  // ── File dipilih ──────────────────────────────────────
  const handleFileSelected = useCallback(async (file: File) => {
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError(null);
    setErrorType(null);
    setRetryCount(0);
    setStep("processing");
    setScanPhase("uploading");
    startTimer();

    try {
      const receipt = await apiUploadReceipt(file);
      setReceiptId(receipt.id);
      stopTimer();
      await runOcr(file, receipt.id);
    } catch (err) {
      stopTimer();
      const msg = err instanceof Error ? err.message : "Gagal mengupload foto";
      setError(msg);
      setErrorType("upload");
      setStep("upload");
    }
  }, [runOcr]);

  // ── Retry OCR ────────────────────────────────────────
  const handleRetryOcr = useCallback(() => {
    if (!imageFile || !receiptId) return;
    setRetryCount((c) => c + 1);
    runOcr(imageFile, receiptId);
  }, [imageFile, receiptId, runOcr]);

  // ── Input manual (skip OCR) ───────────────────────────
  const handleManualInput = useCallback(() => {
    setError(null);
    setErrorType(null);
    setOcrResult(EMPTY_OCR);
    setStep("confirm");
  }, []);

  // ── Konfirmasi → simpan transaksi ────────────────────
  const handleConfirm = useCallback(async (edited: OcrResult) => {
    setError(null);
    try {
      let tanggal = new Date().toISOString().split("T")[0];
      if (edited.tanggal_waktu) {
        const match = edited.tanggal_waktu.match(/(\d{2})\/(\d{2})\/(\d{4})/);
        if (match) tanggal = `${match[3]}-${match[2]}-${match[1]}`;
      }
      await apiCreateTransaction({
        receipt_id:       receiptId ?? undefined,
        nama_toko:        edited.nama_toko,
        tanggal,
        total:            Number(edited.total_belanja) || 0,
        items:            edited.line_item.map((text) => ({ text, category: edited.kategori })),
        kategori:         edited.kategori,
        kategori_summary: { [edited.kategori]: edited.line_item.length || 1 },
      });
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan transaksi.");
    }
  }, [receiptId]);

  const handleReset = useCallback(() => {
    stopTimer();
    setStep("upload");
    setImagePreview(null);
    setImageFile(null);
    setOcrResult(null);
    setReceiptId(null);
    setError(null);
    setErrorType(null);
    setRetryCount(0);
    setScanPhase("uploading");
    setElapsed(0);
  }, []);

  // ── Render ─────────────────────────────────────────────
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-gradient-to-br from-[#0F172B] to-emerald-600 rounded-2xl p-5 shadow-sm shadow-slate-900/20">
        <h1 className="text-xl sm:text-2xl font-bold text-white">Scan Struk</h1>
        <p className="text-sm text-emerald-100 mt-0.5">Upload foto struk belanja, AI akan mengekstrak data otomatis</p>
      </div>

      <Stepper current={step} />

      {/* ── Error OCR — tampil di atas ScanProgress ── */}
      {errorType === "ocr" && error && step === "processing" && imagePreview && (
        <OcrErrorPanel
          error={error}
          retryCount={retryCount}
          onRetry={handleRetryOcr}
          onManual={handleManualInput}
          onReset={handleReset}
        />
      )}

      {/* ── Error upload ── */}
      {errorType === "upload" && error && (
        <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600">
          ⚠️ Gagal upload foto: {error}
        </div>
      )}

      {step === "upload" && <UploadZone onFileSelected={handleFileSelected} />}

      {step === "processing" && imagePreview && !errorType && (
        <ScanProgress imagePreview={imagePreview} phase={scanPhase} elapsed={elapsed} />
      )}

      {/* Processing dengan error OCR — tetap tampilkan gambar */}
      {step === "processing" && imagePreview && errorType === "ocr" && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="bg-slate-50 flex items-center justify-center min-h-48 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imagePreview} alt="Struk" className="max-h-64 object-contain rounded-lg" />
          </div>
        </div>
      )}

      {step === "confirm" && saveWarning && (
        <div className="px-4 py-3 rounded-xl bg-amber-50 border border-amber-100 text-xs text-amber-700 font-mono break-all">
          {saveWarning}
        </div>
      )}

      {step === "confirm" && ocrResult && imagePreview && (
        <OcrConfirmForm
          result={ocrResult}
          imagePreview={imagePreview}
          onConfirm={handleConfirm}
          onRetry={handleReset}
        />
      )}

      {step === "confirm" && ocrResult && !imagePreview && (
        <OcrConfirmForm
          result={ocrResult}
          imagePreview=""
          onConfirm={handleConfirm}
          onRetry={handleReset}
        />
      )}

      {step === "done" && (
        <DoneState onScanAnother={handleReset} onViewHistory={() => router.push("/transactions")} />
      )}

      {/* Error transaksi */}
      {error && !errorType && (
        <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600">
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}

// ── OCR Error Panel ───────────────────────────────────────────────────────────

function OcrErrorPanel({ error, retryCount, onRetry, onManual, onReset }: {
  error:      string;
  retryCount: number;
  onRetry:    () => void;
  onManual:   () => void;
  onReset:    () => void;
}) {
  const isNetworkErr = error.toLowerCase().includes("fetch") || error.toLowerCase().includes("network");
  const isTimeout    = error.toLowerCase().includes("timeout") || error.toLowerCase().includes("abort");

  return (
    <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center shrink-0 mt-0.5">
          <span className="text-lg">⚠️</span>
        </div>
        <div>
          <h3 className="font-bold text-slate-900">
            {isNetworkErr || isTimeout ? "Model AI belum aktif" : "Proses OCR gagal"}
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            {isNetworkErr || isTimeout
              ? "HF Space sedang tidur (sleeping). Klik retry — model butuh 30–60 detik untuk aktif kembali."
              : error}
          </p>
        </div>
      </div>

      {(isNetworkErr || isTimeout) && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-700 space-y-1">
          <p className="font-semibold">Kenapa ini terjadi?</p>
          <p>HF Spaces gratis otomatis sleep setelah tidak digunakan. Request pertama membangunkannya, tapi butuh waktu 30–60 detik untuk model AI (YOLO + CRNN) termuat ke memori.</p>
          <p className="font-medium mt-2">Klik <strong>Retry OCR</strong> — model biasanya sudah siap setelah 1–2x retry.</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          onClick={onRetry}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry OCR {retryCount > 0 && `(${retryCount}x)`}
        </button>

        <button
          onClick={onManual}
          className="flex items-center gap-2 border border-slate-200 text-slate-700 text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-slate-50 transition-colors"
        >
          <PenLine className="w-3.5 h-3.5" />
          Input Manual
        </button>

        <button
          onClick={onReset}
          className="text-sm text-slate-400 hover:text-slate-600 px-3 py-2.5 transition-colors"
        >
          Ganti Foto
        </button>
      </div>
    </div>
  );
}

// ── Stepper ───────────────────────────────────────────────────────────────────

const STEPS: {
  key: ScanStep; label: string; sublabel: string;
  icon: React.ElementType; activeBg: string; doneBg: string; activeShadow: string;
}[] = [
  { key: "upload",     label: "Upload",     sublabel: "Pilih foto struk",    icon: Camera,        activeBg: "bg-emerald-500", doneBg: "bg-emerald-500", activeShadow: "shadow-slate-900/20" },
  { key: "processing", label: "Proses AI",  sublabel: "Deteksi & baca teks", icon: SealCheck,     activeBg: "bg-blue-500",    doneBg: "bg-blue-500",    activeShadow: "shadow-blue-200" },
  { key: "confirm",    label: "Konfirmasi", sublabel: "Cek & koreksi data",  icon: ClipboardText, activeBg: "bg-violet-500",  doneBg: "bg-violet-500",  activeShadow: "shadow-violet-200" },
  { key: "done",       label: "Tersimpan",  sublabel: "Transaksi berhasil",  icon: CheckFat,      activeBg: "bg-slate-800",   doneBg: "bg-slate-800",   activeShadow: "shadow-slate-200" },
];

const stepOrder: Record<ScanStep, number> = { upload: 0, processing: 1, confirm: 2, done: 3 };

function Stepper({ current }: { current: ScanStep }) {
  const currentIdx = stepOrder[current];
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-4 sm:px-8 py-4 sm:py-5">
      <div className="flex items-center w-full">
        {STEPS.map((s, idx) => {
          const done = idx < currentIdx; const active = idx === currentIdx; const Icon = s.icon;
          return (
            <Fragment key={s.key}>
              <div className="flex flex-col items-center gap-2 sm:gap-2.5 shrink-0">
                <div className="relative">
                  <div className={`w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all duration-300 ${done ? `${s.doneBg} shadow-lg ${s.activeShadow}` : active ? `${s.activeBg} shadow-xl ${s.activeShadow} scale-105` : "bg-slate-100 border-2 border-slate-200"}`}>
                    {done ? <CheckFat weight="fill" className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                           : <Icon weight={active ? "fill" : "regular"} className={`w-4 h-4 sm:w-6 sm:h-6 ${active ? "text-white" : "text-slate-400"}`} />}
                  </div>
                  <span className={`absolute -top-2 -right-2 w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ring-2 ring-white ${done ? "bg-emerald-500 text-white" : active ? "bg-white text-slate-900 shadow-md border border-slate-100" : "bg-slate-300 text-slate-500"}`}>{idx + 1}</span>
                </div>
                <div className="text-center hidden sm:block">
                  <p className={`text-xs leading-tight ${active ? "font-bold text-slate-900" : done ? "font-semibold text-slate-500" : "font-medium text-slate-400"}`}>{s.label}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{s.sublabel}</p>
                </div>
              </div>
              {idx < STEPS.length - 1 && (
                <div className="flex-1 h-1.5 mx-2 sm:mx-3 rounded-full overflow-hidden bg-slate-200 self-start mt-5 sm:mt-7">
                  <div className="h-full rounded-full transition-all duration-700 ease-in-out"
                    style={{ width: idx < currentIdx ? "100%" : "0%", background: "linear-gradient(90deg, #10b981, #6366f1)" }} />
                </div>
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

function DoneState({ onScanAnother, onViewHistory }: { onScanAnother: () => void; onViewHistory: () => void }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-10 flex flex-col items-center text-center gap-4">
      <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-3xl">✅</div>
      <div>
        <h3 className="text-lg font-bold text-slate-900">Transaksi Tersimpan!</h3>
        <p className="text-sm text-slate-500 mt-1">Data struk berhasil diekstrak dan masuk ke riwayat transaksimu.</p>
      </div>
      <div className="flex gap-3 mt-2">
        <button onClick={onScanAnother} className="bg-slate-900 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-slate-800 transition-colors">Scan Struk Lagi</button>
        <button onClick={onViewHistory} className="border border-slate-200 text-slate-700 text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-slate-50 transition-colors">Lihat Riwayat</button>
      </div>
    </div>
  );
}

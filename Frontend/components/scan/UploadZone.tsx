"use client";

import { useRef, useState, useCallback } from "react";
import { Upload, Camera, ImagePlus } from "lucide-react";

interface Props {
  onFileSelected: (file: File) => void;
}

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 10;

export default function UploadZone({ onFileSelected }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validate = (file: File): string | null => {
    if (!ACCEPTED.includes(file.type)) return "Format tidak didukung. Gunakan JPG, PNG, atau WEBP.";
    if (file.size > MAX_MB * 1024 * 1024) return `Ukuran file melebihi ${MAX_MB}MB.`;
    return null;
  };

  const handleFile = useCallback(
    (file: File) => {
      const err = validate(file);
      if (err) { setError(err); return; }
      setError(null);
      onFileSelected(file);
    },
    [onFileSelected]
  );

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative cursor-pointer border-2 border-dashed rounded-2xl p-8 sm:p-12 flex flex-col items-center gap-4 transition-all duration-200 ${
          dragging
            ? "border-emerald-400 bg-emerald-50"
            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(",")}
          className="hidden"
          onChange={onInputChange}
        />

        {/* Icon */}
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${dragging ? "bg-emerald-100" : "bg-slate-100"}`}>
          <ImagePlus className={`w-7 h-7 ${dragging ? "text-emerald-600" : "text-slate-400"}`} />
        </div>

        {/* Text */}
        <div className="text-center">
          <p className="font-semibold text-slate-700 text-base">
            {dragging ? "Lepas di sini" : "Drag & drop foto struk"}
          </p>
          <p className="text-sm text-slate-400 mt-1">atau klik untuk pilih dari galeri</p>
        </div>

        {/* Specs */}
        <p className="text-xs text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full">
          JPG · PNG · WEBP &nbsp;·&nbsp; Maks {MAX_MB}MB
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3">
          ⚠️ {error}
        </div>
      )}

      {/* Tips */}
      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
        <p className="text-sm font-semibold text-amber-800 mb-2">💡 Tips untuk hasil terbaik</p>
        <ul className="text-xs text-amber-700 space-y-1">
          <li>• Foto dalam kondisi cahaya cukup, hindari bayangan</li>
          <li>• Pastikan seluruh struk terlihat, tidak terpotong</li>
          <li>• Foto tegak lurus, tidak terlalu miring (&lt; 15°)</li>
          <li>• Resolusi minimal 720p untuk akurasi terbaik</li>
        </ul>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => inputRef.current?.click()}
          className="flex items-center justify-center gap-2 border border-slate-200 rounded-xl py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <Upload className="w-4 h-4" />
          Upload dari Galeri
        </button>
        <button
          disabled
          className="flex items-center justify-center gap-2 border border-slate-200 rounded-xl py-3 text-sm font-medium text-slate-400 cursor-not-allowed bg-slate-50"
          title="Fitur kamera hanya tersedia di mobile"
        >
          <Camera className="w-4 h-4" />
          Buka Kamera
        </button>
      </div>
    </div>
  );
}

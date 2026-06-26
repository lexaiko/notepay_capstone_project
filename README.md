# NotePay — Catatan Keuangan Otomatis dari Foto Struk

**Coding Camp 2026 powered by DBS Foundation** · Team CC26-PSU410

Aplikasi web yang memungkinkan pengguna memotret struk belanja fisik. Model AI mandiri
mengekstrak dan mengklasifikasikan pengeluaran secara otomatis. Chatbot Gemini memberikan
saran finansial berdasarkan pola belanja.

---

## Model & Dataset

Model yang sudah dilatih dan dataset tersedia di Google Drive:

**[Download Model & Dataset (Google Drive)](https://drive.google.com/drive/folders/1tk9cKByiITKZMtpv1Bp29fOlvC69Be0a?usp=drive_link)**

| File | Keterangan |
|---|---|
| `yolo/best.pt` | Model YOLOv8n-OBB — deteksi region struk |
| `crnn/inference_model.keras` | Model CRNN+CTC — text recognition |
| `classifier/classifier_model.keras` | Model Classifier — kategorisasi item |
| `dataset/` | Dataset struk Indonesia (foto + labels.csv) |

> Model juga tersedia di Hugging Face Hub: [`NeoCode77/notepay-models`](https://huggingface.co/NeoCode77/notepay-models)

---

## Struktur Repo

```
NotePay/
├── Artificial/
│   ├── train/      ← Model AI: training YOLOv8 + CRNN + Classifier
│   └── api/        ← Flask API server (menghubungkan model ke frontend)
├── Backend/        ← Express.js REST API + Supabase
├── Frontend/       ← Next.js App Router (UI utama)
└── Streamlit/      ← Dashboard analitik (Streamlit)
```

---

## Prasyarat Global

| Tools | Versi minimal | Keterangan |
|---|---|---|
| Node.js | 18+ | Untuk Frontend & Backend |
| Python | 3.10–3.11 | Untuk AI & Streamlit |
| Git | — | |

---

## 1. Artificial — Training Model AI

> Jalankan hanya jika ingin melatih ulang model dari awal.
> Model yang sudah jadi tersedia di HF Hub: `NeoCode77/notepay-models`

### Prasyarat

- Windows: Python 3.11, GPU NVIDIA (opsional)
- WSL2 Ubuntu 22.04: Python 3.10, TensorFlow GPU (opsional)

### Setup environment

**Windows (venv-yolo) — untuk YOLO:**

```powershell
cd Artificial/train

python -m venv venv-yolo
venv-yolo\Scripts\activate

pip install -r requirements-yolo.txt
```

**WSL2 (venv-tf) — untuk CRNN TensorFlow:**

```bash
wsl -d Ubuntu-22.04
cd "/mnt/c/path/to/NotePay/Artificial/train"

python3.10 -m venv ~/venv-tf
source ~/venv-tf/bin/activate

pip install -r requirements-tf.txt
```

### Konfigurasi

Salin `.env.example` ke `.env` di root project lama (Capstone Project), isi Roboflow key:

```
ROBOFLOW_API_KEY=xxxxxxxx
ROBOFLOW_WORKSPACE=nama-workspace
ROBOFLOW_PROJECT=nama-project
ROBOFLOW_VERSION=1
```

### Urutan Training (5 Fase)

```powershell
# Fase 2 — Download dataset + Training YOLO (Windows, venv-yolo)
venv-yolo\Scripts\activate
python download_dataset.py
python fase2_train_yolo.py

# Fase 3 — Ekstrak crop + auto-label (Windows, venv-yolo)
python fase3_prepare_dataset.py --raw-dir data/raw_receipts

# Fase 4 — Training CRNN TensorFlow (WSL2, venv-tf)
source ~/venv-tf/bin/activate
python fase4_train_crnn.py

# Fase 5 — Training Classifier kategori (WSL2, venv-tf)
python fase5_train_classifier.py
```

Output model tersimpan di `models/` (tidak di-commit — upload ke Google Drive / HF Hub).

---

## 2. Artificial — API Server (Flask)

Server AI yang menerima foto struk dan mengembalikan hasil OCR + klasifikasi.

### Prasyarat

- Python 3.10+
- Model sudah tersedia (download otomatis dari HF Hub jika menggunakan `model_loader.py`)

### Setup

```bash
cd Artificial/api

python -m venv venv-api
source venv-api/bin/activate      # Linux/WSL2
# atau: venv-api\Scripts\activate  # Windows

pip install -r requirements.txt
```

### Konfigurasi

Tidak perlu file `.env` tambahan. Model diunduh otomatis dari HF Hub (`NeoCode77/notepay-models`).

Untuk paksa CPU (jika tidak ada GPU):

```bash
export NOTEPAY_DEVICE=cpu   # Linux/WSL2
# atau: $env:NOTEPAY_DEVICE="cpu"  # PowerShell
```

### Menjalankan

```bash
# Development
python app.py

# Production (gunicorn)
gunicorn -w 1 -b 0.0.0.0:5000 "app:create_app()"
```

Server berjalan di `http://localhost:5000`

### Endpoint

| Method | URL | Keterangan |
|---|---|---|
| `GET` | `/health` | Status model & device |
| `POST` | `/predict` | Upload foto struk → JSON OCR |
| `POST` | `/classify` | Klasifikasi teks item (JSON) |

**Contoh test:**

```bash
# Cek status
curl http://localhost:5000/health

# Prediksi dari foto
curl -X POST http://localhost:5000/predict \
     -F "file=@foto_struk.jpg"

# Klasifikasi item
curl -X POST http://localhost:5000/classify \
     -H "Content-Type: application/json" \
     -d '{"items": ["Indomie Goreng", "Sabun Lifebuoy"]}'
```

---

## 3. Backend (Express.js)

REST API utama yang menghubungkan frontend ke database Supabase dan AI API.

### Prasyarat

- Node.js 18+
- Akun Supabase (buat project gratis di [supabase.com](https://supabase.com))

### Setup

```bash
cd Backend
npm install
```

### Konfigurasi

Salin `.env.example` menjadi `.env` dan isi nilainya:

```bash
cp .env.example .env
```

```env
PORT=3000
NODE_ENV=development
API_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:5173

# Supabase — ambil dari dashboard Supabase > Settings > API
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
STORAGE_BUCKET=receipts

# JWT — buat string acak minimal 32 karakter
JWT_SECRET=ganti_dengan_secret_kuat_minimal_32_karakter
JWT_REFRESH_SECRET=ganti_dengan_secret_refresh_berbeda

# Gemini API — ambil dari Google AI Studio
GEMINI_API_KEY=AIza...
```

### Inisialisasi Database

Jalankan SQL schema di Supabase SQL Editor:

```bash
# Salin isi file ini, paste di Supabase > SQL Editor > New query
cat supabase_schema.sql
```

Lalu jalankan `supabase_seed.sql` untuk data awal (opsional).

### Menjalankan

```bash
# Development (auto-reload dengan nodemon)
npm run dev

# Production
npm start
```

Server berjalan di `http://localhost:3000`

---

## 4. Frontend (Next.js)

Antarmuka pengguna utama — kamera, dashboard, riwayat transaksi, chatbot.

### Prasyarat

- Node.js 18+
- Backend & AI API sudah berjalan

### Setup

```bash
cd Frontend
npm install
```

### Konfigurasi

Salin `.env.local.example` menjadi `.env.local`:

```bash
cp .env.local.example .env.local
```

```env
# URL backend Express.js
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1

# URL AI API (Flask)
# Lokal : http://localhost:5000
# HF Spaces: https://NeoCode77-notepay-api.hf.space
NEXT_PUBLIC_HF_API_URL=http://localhost:5000
```

### Menjalankan

```bash
# Development (hot-reload)
npm run dev
```

Buka browser: `http://localhost:3001`

```bash
# Build untuk production
npm run build
npm start
```

---

## 5. Streamlit — Dashboard Analitik

Dashboard visualisasi data pengeluaran, statistik, dan EDA.

### Prasyarat

- Python 3.10+
- Koneksi ke Supabase (opsional, bisa pakai data lokal)

### Setup

```bash
cd Streamlit

python -m venv venv-streamlit
source venv-streamlit/bin/activate      # Linux/Mac
# atau: venv-streamlit\Scripts\activate  # Windows

pip install -r requirements.txt
```

### Konfigurasi (opsional)

Jika dashboard terhubung ke Supabase, buat `.env`:

```env
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
```

### Menjalankan

```bash
streamlit run dashboard.py
```

Buka browser: `http://localhost:8501`

---

## Urutan Menjalankan Lokal (Full Stack)

Buka **4 terminal** secara bersamaan:

```
Terminal 1 — AI API
  cd Artificial/api && source venv-api/bin/activate && python app.py

Terminal 2 — Backend
  cd Backend && npm run dev

Terminal 3 — Frontend
  cd Frontend && npm run dev

Terminal 4 — Streamlit (opsional)
  cd Streamlit && source venv-streamlit/bin/activate && streamlit run dashboard.py
```

| Layanan | URL |
|---|---|
| Frontend | http://localhost:3001 |
| Backend API | http://localhost:3000 |
| AI API | http://localhost:5000 |
| Streamlit | http://localhost:8501 |

---

## Arsitektur Sistem

```
Pengguna
    │ foto struk
    ▼
[Frontend — Next.js :3001]
    │ POST /predict (gambar)
    ▼
[AI API — Flask :5000]
    ├── YOLOv8-OBB   → deteksi region struk
    ├── CRNN + CTC   → baca teks per region
    └── Classifier   → kategorikan item
    │ JSON hasil OCR
    ▼
[Frontend — konfirmasi pengguna]
    │ simpan transaksi
    ▼
[Backend — Express.js :3000]
    │
    ▼
[Supabase — PostgreSQL + Storage]

[Streamlit :8501] ← baca Supabase → visualisasi dashboard
```

---

## Tim

| Nama | Role |
|---|---|
| Kresna Yuda Permana | PM + AI Engineer |
| Eko Bagus Susanto | AI Engineer |
| Siti Novi Alya | Front-End |
| Ilham Arsalan Nur Illahi | Back-End |
| Najmi Hafizh Mauludan Zain | Fullstack Support |
| Firdhania Nur Rizky Setyarini | Data Scientist |

**Program:** Coding Camp 2026 powered by DBS Foundation · Team ID: CC26-PSU410

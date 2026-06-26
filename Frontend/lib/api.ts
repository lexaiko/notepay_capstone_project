const API_URL    = process.env.NEXT_PUBLIC_API_URL    ?? "http://localhost:3000/api/v1";
const AI_API_URL = process.env.NEXT_PUBLIC_AI_API_URL ?? "https://NeoCode77-notepay-receipt-demo.hf.space";

// ── Token helpers ────────────────────────────────────────────────────────────

export const getToken        = () => (typeof window !== "undefined" ? localStorage.getItem("notepay_token")   : null);
export const getRefreshToken = () => (typeof window !== "undefined" ? localStorage.getItem("notepay_refresh") : null);
export const setTokens = (access: string, refresh: string) => {
  localStorage.setItem("notepay_token",   access);
  localStorage.setItem("notepay_refresh", refresh);
};
export const clearTokens = () => {
  localStorage.removeItem("notepay_token");
  localStorage.removeItem("notepay_refresh");
};

// ── Core fetch wrapper ───────────────────────────────────────────────────────

async function _tryRefresh(): Promise<boolean> {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  try {
    const res = await fetch(`${API_URL}/auth/refresh-token`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ refresh_token: refresh }),
    });
    if (!res.ok) return false;
    const json = await res.json();
    setTokens(json.data.token.access_token, json.data.token.refresh_token);
    return true;
  } catch {
    return false;
  }
}

type FetchOptions = RequestInit & { skipAuth?: boolean };

export async function apiFetch(path: string, options: FetchOptions = {}): Promise<Response> {
  const { skipAuth, ...fetchOpts } = options;
  const isFormData = fetchOpts.body instanceof FormData;

  const headers: Record<string, string> = {};
  if (!isFormData) headers["Content-Type"] = "application/json";

  const token = getToken();
  if (token && !skipAuth) headers["Authorization"] = `Bearer ${token}`;

  // Merge caller-provided headers
  Object.assign(headers, fetchOpts.headers ?? {});

  let res = await fetch(`${API_URL}${path}`, { ...fetchOpts, headers });

  if (res.status === 401 && !skipAuth) {
    const refreshed = await _tryRefresh();
    if (refreshed) {
      headers["Authorization"] = `Bearer ${getToken()}`;
      res = await fetch(`${API_URL}${path}`, { ...fetchOpts, headers });
    } else {
      clearTokens();
      window.location.href = "/login";
      throw new Error("Session expired");
    }
  }

  return res;
}

// ── Auth ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
}

export async function apiLogin(email: string, password: string, remember_me = false) {
  const res  = await apiFetch("/auth/login", { method: "POST", body: JSON.stringify({ email, password, remember_me }), skipAuth: true });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Login gagal");
  setTokens(json.data.token.access_token, json.data.token.refresh_token);
  return json.data.user as User;
}

export async function apiRegister(name: string, email: string, password: string) {
  const res  = await apiFetch("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }), skipAuth: true });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Registrasi gagal");
  setTokens(json.data.token.access_token, json.data.token.refresh_token);
  return json.data.user as User;
}

export async function apiLogout(refresh_token?: string | null) {
  await apiFetch("/auth/logout", { method: "POST", body: JSON.stringify({ refresh_token, logout_all_devices: false }) });
  clearTokens();
}

export async function apiGetProfile() {
  const res  = await apiFetch("/user/profile");
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal ambil profil");
  return json.data as User;
}

export async function apiUpdateProfile(data: { name?: string; email?: string }) {
  const res  = await apiFetch("/user/profile", { method: "PUT", body: JSON.stringify(data) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal update profil");
  return json.data as User;
}

// ── Receipts ─────────────────────────────────────────────────────────────────

export async function apiUploadReceipt(file: File) {
  const form = new FormData();
  form.append("file", file);
  const res  = await apiFetch("/receipts", { method: "POST", body: form });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal upload struk");
  return json.data as { id: string; image_url: string; status: string };
}

// ── OCR ──────────────────────────────────────────────────────────────────────

export interface OcrApiResult {
  receipt_id:            string;
  nama_toko:             string | null;
  tanggal_waktu:         string | null;
  tanggal_parsed:        string | null;
  total_belanja:         string | null;
  total_parsed:          number;
  line_item:             string[];
  line_item_classified:  { text: string; category: string; confidence: number }[];
  kategori_summary:      Record<string, number>;
  elapsed_ms:            number | null;
}

/**
 * Panggil Gradio HF Space langsung dari frontend.
 * Alur (sesuai API-DOCS.md):
 *   1. POST /upload              → dapat path file
 *   2. POST /call/api_predict    → dapat event_id
 *   3. GET  /call/api_predict/:id → SSE → parse data[0] sebagai JSON
 */
export async function apiCallHfOcr(file: File): Promise<OcrApiResult> {
  const controller = new AbortController();
  const timeout    = setTimeout(() => controller.abort(), 180_000); // 3 menit

  try {
    // ── Step 1: Upload gambar ──────────────────────────────────────────────
    const uploadForm = new FormData();
    uploadForm.append("files", file);
    const uploadRes = await fetch(`${AI_API_URL}/upload`, {
      method: "POST",
      body:   uploadForm,
      signal: controller.signal,
    });
    if (!uploadRes.ok) {
      const t = await uploadRes.text();
      throw new Error(`Upload error ${uploadRes.status}: ${t.slice(0, 200)}`);
    }
    // Response: ["/tmp/gradio/<hash>/nama_file.jpg"]
    const uploadData: string[] = await uploadRes.json();
    const uploadedPath = uploadData[0];
    if (!uploadedPath) throw new Error("Upload response tidak valid");

    // ── Step 2: Submit job ────────────────────────────────────────────────
    const jobRes = await fetch(`${AI_API_URL}/call/api_predict`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({
        data: [
          { path: uploadedPath, meta: { _type: "gradio.FileData" } },
          0.25,
        ],
      }),
      signal: controller.signal,
    });
    if (!jobRes.ok) {
      const t = await jobRes.text();
      throw new Error(`Gradio API error ${jobRes.status}: ${t.slice(0, 200)}`);
    }
    const { event_id } = await jobRes.json();
    if (!event_id) throw new Error("Gradio tidak mengembalikan event_id");

    // ── Step 3: Polling hasil (SSE) ───────────────────────────────────────
    const resultRes = await fetch(`${AI_API_URL}/call/api_predict/${event_id}`, {
      signal: controller.signal,
    });
    if (!resultRes.ok) {
      const t = await resultRes.text();
      throw new Error(`Stream error ${resultRes.status}: ${t.slice(0, 200)}`);
    }

    const sseText = await resultRes.text();
    // Ambil baris "data:" yang berisi hasil (bukan heartbeat)
    const dataLine = sseText.split("\n").find((l) => {
      if (!l.startsWith("data:")) return false;
      const val = l.replace("data:", "").trim();
      return val.startsWith("[") && val !== "[]";
    });
    if (!dataLine) throw new Error("Tidak ada hasil OCR dari model");

    const raw: string[] = JSON.parse(dataLine.replace("data:", "").trim());
    const result = JSON.parse(raw[0]) as OcrApiResult;

    clearTimeout(timeout);
    if ((result as { error?: string }).error) throw new Error((result as { error?: string }).error);
    return result;

  } catch (e) {
    clearTimeout(timeout);
    if (e instanceof Error && e.name === "AbortError") {
      throw new Error("OCR timeout — model mungkin sedang cold start, coba lagi");
    }
    throw e;
  }
}

/**
 * Simpan hasil OCR (dari HF Space) ke backend Vercel.
 * Backend menyimpan ke tabel ocr_results di Supabase.
 */
export async function apiSaveOcrResult(receiptId: string, ocrData: OcrApiResult) {
  const res  = await apiFetch(`/ocr/${receiptId}`, {
    method: "POST",
    body:   JSON.stringify(ocrData),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal menyimpan hasil OCR");
  return json.data as OcrApiResult;
}

// ── Transactions ─────────────────────────────────────────────────────────────

export interface Transaction {
  id:               string;
  receipt_id:       string | null;
  nama_toko:        string | null;
  tanggal:          string;
  total:            number;
  kategori:         string;
  kategori_summary: Record<string, number>;
  items:            { text: string; category?: string; confidence?: number }[];
  notes:            string | null;
  status:           "confirmed";
  created_at:       string;
  updated_at?:      string;
}

export async function apiUpdateTransaction(id: string, data: {
  nama_toko?: string;
  tanggal?:   string;
  total?:     number;
  kategori?:  string;
  notes?:     string;
}) {
  const res  = await apiFetch(`/transactions/${id}`, { method: "PUT", body: JSON.stringify(data) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal update transaksi");
  return json.data as Transaction;
}

export async function apiGetTransaction(id: string) {
  const res  = await apiFetch(`/transactions/${id}`);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal ambil detail transaksi");
  return json.data as Transaction;
}

export async function apiGetTransactions(params?: { bulan?: number; tahun?: number; category?: string; page?: number; limit?: number }) {
  const q = new URLSearchParams();
  if (params?.bulan)    q.set("bulan",    String(params.bulan));
  if (params?.tahun)    q.set("tahun",    String(params.tahun));
  if (params?.category) q.set("category", params.category);
  if (params?.page)     q.set("page",     String(params.page));
  if (params?.limit)    q.set("limit",    String(params.limit));
  const res  = await apiFetch(`/transactions?${q}`);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal ambil transaksi");
  return { transactions: json.data as Transaction[], meta: json.meta };
}

export async function apiCreateTransaction(data: {
  receipt_id?: string;
  nama_toko?:  string;
  tanggal:     string;
  total:       number;
  items?:      { text: string; category?: string }[];
  kategori?:   string;
  kategori_summary?: Record<string, number>;
  notes?:      string;
}) {
  const res  = await apiFetch("/transactions", { method: "POST", body: JSON.stringify(data) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal simpan transaksi");
  return json.data as Transaction;
}

export async function apiDeleteTransaction(id: string) {
  const res = await apiFetch(`/transactions/${id}`, { method: "DELETE" });
  if (!res.ok) { const json = await res.json(); throw new Error(json.message ?? "Gagal hapus transaksi"); }
}

// ── Incomes ──────────────────────────────────────────────────────────────────

export interface Income {
  id:         string;
  sumber:     string;
  kategori:   string;
  jumlah:     number;
  tanggal:    string;
  bulan:      number;
  tahun:      number;
  created_at: string;
  updated_at?: string;
}

export async function apiGetIncomes(params?: { bulan?: number; tahun?: number }) {
  const q = new URLSearchParams();
  if (params?.bulan) q.set("bulan", String(params.bulan));
  if (params?.tahun) q.set("tahun", String(params.tahun));
  const res  = await apiFetch(`/incomes?${q}`);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal ambil pendapatan");
  return json.data as Income[];
}

export async function apiCreateIncome(data: { sumber: string; kategori: string; jumlah: number; tanggal: string }) {
  const res  = await apiFetch("/incomes", { method: "POST", body: JSON.stringify(data) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal tambah pendapatan");
  return json.data as Income;
}

export async function apiUpdateIncome(id: string, data: Partial<{ sumber: string; kategori: string; jumlah: number; tanggal: string }>) {
  const res  = await apiFetch(`/incomes/${id}`, { method: "PUT", body: JSON.stringify(data) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal update pendapatan");
  return json.data as Income;
}

export async function apiDeleteIncome(id: string) {
  const res = await apiFetch(`/incomes/${id}`, { method: "DELETE" });
  if (!res.ok) { const json = await res.json(); throw new Error(json.message ?? "Gagal hapus pendapatan"); }
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

export interface DashboardSummary {
  bulan:             number;
  tahun:             number;
  total_pengeluaran: number;
  total_pemasukan:   number;
  total_budget:      number;
  saldo:             number;
  jumlah_transaksi:  number;
  budget_usage:      { category: string; budget: number; spent: number; remaining: number; percent: number }[];
}

export interface TrendPoint {
  bulan:             number;
  tahun:             number;
  label:             string;
  total_pengeluaran: number;
  total_pemasukan:   number;
}

export interface CategoryBreakdown {
  bulan:             number;
  tahun:             number;
  total_pengeluaran: number;
  breakdown:         { category: string; amount: number; percent: number }[];
}

export async function apiGetDashboardSummary(bulan?: number, tahun?: number) {
  const q = new URLSearchParams();
  if (bulan) q.set("bulan", String(bulan));
  if (tahun) q.set("tahun", String(tahun));
  const res  = await apiFetch(`/dashboard/summary?${q}`);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal ambil summary");
  return json.data as DashboardSummary;
}

export async function apiGetTrend(months = 5) {
  const res  = await apiFetch(`/dashboard/trend?months=${months}`);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal ambil tren");
  return json.data as TrendPoint[];
}

export async function apiGetByCategory(bulan?: number, tahun?: number) {
  const q = new URLSearchParams();
  if (bulan) q.set("bulan", String(bulan));
  if (tahun) q.set("tahun", String(tahun));
  const res  = await apiFetch(`/dashboard/by-category?${q}`);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal ambil breakdown");
  return json.data as CategoryBreakdown;
}

// ── Budgets ───────────────────────────────────────────────────────────────────

export interface Budget {
  id:        string;
  category:  string;
  color:     string;
  amount:    number;
  spent:     number;
  remaining: number;
  percent:   number;
  bulan:     number;
  tahun:     number;
  threshold: number;
  recurring: boolean;
}

export async function apiGetBudgets(bulan?: number, tahun?: number) {
  const q = new URLSearchParams();
  if (bulan) q.set("bulan", String(bulan));
  if (tahun) q.set("tahun", String(tahun));
  const res  = await apiFetch(`/budgets?${q}`);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal ambil budget");
  return json.data as Budget[];
}

export async function apiSetBudget(data: { category: string; amount: number; bulan: number; tahun: number; threshold_percent?: number; recurring?: boolean }) {
  const res  = await apiFetch("/budgets", { method: "POST", body: JSON.stringify(data) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal simpan budget");
  return json.data as Budget;
}

export async function apiDeleteBudget(id: string) {
  const res = await apiFetch(`/budgets/${id}`, { method: "DELETE" });
  if (!res.ok) { const json = await res.json(); throw new Error(json.message ?? "Gagal hapus budget"); }
}

export async function apiGetCategories() {
  const res  = await apiFetch("/categories");
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal ambil kategori");
  return json.data as { id: string; name: string; color: string; icon: string }[];
}

// ── Chatbot ───────────────────────────────────────────────────────────────────

export async function apiChatbot(
  message: string,
  history: { role: "user" | "assistant"; content: string }[],
  conversation_id?: string | null,
) {
  const res  = await apiFetch("/chatbot/message", {
    method: "POST",
    body:   JSON.stringify({ message, history, conversation_id }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Gagal kirim pesan");
  return json.data as { reply: string; conversation_id: string; context_used: { bulan: number; tahun: number } };
}

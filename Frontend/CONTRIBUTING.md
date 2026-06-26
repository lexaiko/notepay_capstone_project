# Contributing Guide — NotePay Frontend

## Branching Strategy

```
main  ←  production-ready, TIDAK boleh push langsung
  └── dev  ←  integrasi semua fitur
        ├── feat/receipt-upload-ui
        ├── feat/dashboard-analytics
        └── fix/auth-redirect
```

- Semua pekerjaan harian → buat branch baru dari `dev`
- Merge ke `dev` via Pull Request, minimal 1 reviewer
- Merge ke `main` hanya saat siap release

## Nama Branch

Format: `<type>/<deskripsi-singkat>`

| Type | Kapan dipakai |
|---|---|
| `feat/` | Fitur baru |
| `fix/` | Bug fix |
| `chore/` | Setup, config, dependencies |
| `docs/` | Dokumentasi |
| `refactor/` | Refactor tanpa ubah fungsi |

Contoh:
```
feat/receipt-upload-page
feat/transaction-history
fix/dashboard-chart-overflow
chore/setup-supabase-client
```

## Format Commit Message

Format: `<type>(<scope>): <deskripsi singkat>`

Scope yang digunakan di repo ini: `auth`, `dashboard`, `receipt`, `transaction`, `chatbot`, `ui`, `layout`

| Type | Kapan dipakai |
|---|---|
| `feat` | Fitur baru |
| `fix` | Bug fix |
| `chore` | Config, deps, tooling |
| `docs` | Perubahan dokumentasi |
| `refactor` | Refactor kode |
| `style` | Format/styling (tidak ubah logika) |

Contoh:
```
feat(receipt): tambah halaman upload foto struk dengan preview
feat(dashboard): tambah grafik pengeluaran per kategori
fix(auth): perbaiki redirect setelah login gagal
chore(ui): setup shadcn/ui dan konfigurasi tailwind
style(layout): sesuaikan padding navbar mobile
```

## Alur Kerja Harian

```bash
# 1. Mulai dari dev terbaru
git checkout dev
git pull origin dev

# 2. Buat branch baru
git checkout -b feat/nama-fitur

# 3. Stage file spesifik
git add src/app/dashboard/page.tsx
git add src/components/ReceiptCard.tsx

# 4. Commit
git commit -m "feat(dashboard): tambah komponen grafik pengeluaran"

# 5. Push
git push origin feat/nama-fitur

# 6. Buat Pull Request ke dev via GitHub
```

## Aturan Pull Request

- Title PR ikuti format commit: `feat(scope): deskripsi`
- Minimal **1 reviewer** sebelum merge
- Hapus branch setelah PR di-merge
- Jangan merge PR milik sendiri
- Test di browser sebelum buat PR (mobile + desktop)

### Template Deskripsi PR

```
## Apa yang berubah?
- Deskripsi perubahan

## Screenshot
(lampirkan screenshot jika ada perubahan UI)

## Cara test
1. Langkah pengujian

## Catatan
- Hal yang perlu diperhatikan reviewer
```

## File yang JANGAN di-commit

```
.env
.env.local
.env.production
node_modules/
.next/
out/
```

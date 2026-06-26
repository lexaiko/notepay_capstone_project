# Contributing Guide — NotePay Backend

## Branching Strategy

```
main  ←  production-ready, TIDAK boleh push langsung
  └── dev  ←  integrasi semua fitur
        ├── feat/ocr-endpoint
        ├── feat/transaction-api
        └── fix/auth-middleware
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
feat/ocr-upload-endpoint
feat/transaction-crud
fix/jwt-token-refresh
chore/setup-supabase-connection
```

## Format Commit Message

Format: `<type>(<scope>): <deskripsi singkat>`

Scope yang digunakan di repo ini: `auth`, `transaction`, `ocr`, `budget`, `income`, `db`, `middleware`

| Type | Kapan dipakai |
|---|---|
| `feat` | Fitur baru |
| `fix` | Bug fix |
| `chore` | Config, deps, tooling |
| `docs` | Perubahan dokumentasi |
| `refactor` | Refactor kode |
| `test` | Tambah/ubah test |

Contoh:
```
feat(ocr): tambah endpoint POST /api/ocr/upload dengan validasi file
feat(transaction): tambah CRUD endpoint untuk riwayat transaksi
fix(auth): perbaiki refresh token yang tidak diinvalidate saat logout
chore(db): setup koneksi Supabase dan konfigurasi RLS
refactor(middleware): pisahkan auth middleware ke file terpisah
```

## Alur Kerja Harian

```bash
# 1. Mulai dari dev terbaru
git checkout dev
git pull origin dev

# 2. Buat branch baru
git checkout -b feat/nama-fitur

# 3. Stage file spesifik
git add src/routes/transaction.js
git add src/middleware/auth.js

# 4. Commit
git commit -m "feat(transaction): tambah endpoint GET /api/transactions"

# 5. Push
git push origin feat/nama-fitur

# 6. Buat Pull Request ke dev via GitHub
```

## Aturan Pull Request

- Title PR ikuti format commit: `feat(scope): deskripsi`
- Minimal **1 reviewer** sebelum merge
- Hapus branch setelah PR di-merge
- Jangan merge PR milik sendiri
- Test endpoint dengan Postman/Thunder Client sebelum buat PR

### Template Deskripsi PR

```
## Apa yang berubah?
- Deskripsi perubahan

## Endpoint baru/berubah
- METHOD /path/endpoint — deskripsi singkat

## Cara test
1. Langkah pengujian

## Catatan
- Hal yang perlu diperhatikan reviewer
```

## File yang JANGAN di-commit

```
.env
.env.local
node_modules/
*.log
```

# 🗄️ CatatKeuangan — Backend API

REST API server untuk aplikasi pencatat keuangan pribadi.  
Dibangun dengan **Express.js + PostgreSQL** dengan autentikasi JWT.

---

## 📋 Daftar Isi

- [Fitur](#-fitur)
- [Tech Stack](#-tech-stack)
- [Arsitektur Database](#-arsitektur-database)
- [Struktur Folder](#-struktur-folder)
- [Prasyarat](#-prasyarat)
- [Instalasi & Menjalankan Lokal](#-instalasi--menjalankan-lokal)
- [Environment Variables](#-environment-variables)
- [API Endpoints](#-api-endpoints)
- [Deploy](#-deploy)
- [Tips & Trik](#-tips--trik)

---

## ✨ Fitur

- 🔐 **Autentikasi JWT** — Register, Login, token auto-expire 7 hari
- 💳 **Manajemen Dompet** — Cash, Bank, E-Wallet, Tabungan dengan saldo real-time
- 📊 **Transaksi Atomik** — Saldo dompet otomatis terupdate saat tambah/edit/hapus transaksi (database transaction)
- 📂 **Kategori Kustom** — Income & expense categories dengan ikon dan warna
- 💰 **Anggaran Bulanan** — Budget per kategori dengan carry-over otomatis ke bulan baru
- 🔄 **Transaksi Berulang** — Daily, weekly, monthly — diproses otomatis via cron
- 📈 **Ringkasan Keuangan** — Totals, perubahan %, riwayat 6 bulan
- 🌏 **Timezone-aware** — Semua query tanggal berbasis timezone pengguna
- 🏗️ **Auto-migrate** — Skema database otomatis dibuat saat server start
- 🎭 **Data Demo** — Akun demo dengan data contoh lengkap

---

## 🛠 Tech Stack

| Teknologi | Versi | Fungsi |
|-----------|-------|--------|
| **Node.js** | ≥18 | Runtime |
| **Express** | ^4.19 | Web framework |
| **PostgreSQL** | ≥13 | Database (butuh `gen_random_uuid()`) |
| **pg** | ^8.12 | PostgreSQL driver |
| **bcryptjs** | ^2.4 | Hash password |
| **jsonwebtoken** | ^9.0 | JWT token |
| **node-cron** | ^3.0 | Scheduler untuk recurring transactions |
| **dotenv** | ^16.4 | Environment variables |
| **cors** | ^2.8 | Cross-Origin Resource Sharing |

---

## 🗃 Arsitektur Database

6 tabel utama sesuai ERD:

```
┌──────────┐     ┌───────────┐     ┌──────────────┐
│  users   │────<│  wallets  │────<│ transactions │
│          │     │           │     │              │
│ id (PK)  │     │ user_id   │     │ wallet_id    │
│ name     │     │ name      │     │ category_id  │
│ email    │     │ type      │     │ type         │
│ password │     │ balance   │     │ amount       │
│ timezone │     │ archived  │     │ date         │
│ currency │     └───────────┘     └──────────────┘
└──────────┘            │
      │           ┌───────────┐    ┌──────────────────────┐
      └──────────<│categories │───<│ recurring_transactions│
      │           │           │    │                      │
      │           │ name      │    │ frequency            │
      │           │ type      │    │ next_run_at           │
      │           │ icon      │    │ is_active             │
      │           └───────────┘    └──────────────────────┘
      │
      └──────────<┌──────────┐
                  │ budgets  │
                  │          │
                  │ month    │
                  │ year     │
                  │ limit    │
                  └──────────┘
```

---

## 📁 Struktur Folder

```
backend/
├── server.js        # Semua logic: routes, middleware, schema, cron
├── schema.sql       # Skema SQL lengkap (bisa dijalankan manual via psql)
├── package.json
├── .env.example     # Template environment variables
├── Dockerfile       # Docker image untuk production
├── .dockerignore
├── Procfile         # Untuk Railway / Heroku
├── render.yaml      # Blueprint untuk Render.com
└── .gitignore
```

---

## 📌 Prasyarat

- **Node.js** ≥ 18 (disarankan v20 LTS)
- **PostgreSQL** ≥ 13
- **npm** ≥ 9

---

## 🚀 Instalasi & Menjalankan Lokal

### Langkah 1: Siapkan PostgreSQL

```bash
# Buat database
createdb keuangan

# (Opsional) Jalankan skema manual — tidak wajib karena server auto-migrate
psql -d keuangan -f schema.sql
```

### Langkah 2: Setup Backend

```bash
# Masuk ke folder backend
cd backend

# Install dependencies
npm install

# Salin dan edit environment variables
cp .env.example .env
```

### Langkah 3: Edit file `.env`

```env
DATABASE_URL=postgres://postgres:password@localhost:5432/keuangan
JWT_SECRET=string-acak-yang-panjang-dan-aman
PORT=8080
SEED_DEMO=true
```

### Langkah 4: Jalankan

```bash
# Production mode
npm start

# Development mode (auto-restart saat file berubah)
npm run dev
```

Server berjalan di **http://localhost:8080**

Cek health: `curl http://localhost:8080/api/health`

---

## 🔑 Environment Variables

| Variable | Wajib | Default | Keterangan |
|----------|-------|---------|------------|
| `DATABASE_URL` | ✅ | — | Connection string PostgreSQL |
| `JWT_SECRET` | ✅ (prod) | `dev-secret-ganti-di-production` | Secret key untuk JWT. **WAJIB diganti di production!** |
| `PORT` | ❌ | `8080` | Port server |
| `SEED_DEMO` | ❌ | — | Set `true` untuk buat akun demo |
| `CORS_ORIGIN` | ❌ | `*` (semua origin) | Origin yang diizinkan, pisah koma. Contoh: `http://localhost:5173,https://catatkeuangan.vercel.app` |
| `NODE_ENV` | ❌ | — | Set `production` di production |

---

## 📡 API Endpoints

Base URL: `http://localhost:8080/api`

### Auth
| Method | Endpoint | Body | Keterangan |
|--------|----------|------|------------|
| `POST` | `/auth/register` | `{name, email, password, timezone?, currency?}` | Registrasi pengguna baru |
| `POST` | `/auth/login` | `{email, password}` | Login, dapat token |
| `GET` | `/auth/me` | — | Profil user (perlu token) |

### Wallets
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `GET` | `/wallets` | Daftar dompet aktif (`?includeArchived=true` untuk semua) |
| `GET` | `/wallets/:id` | Detail satu dompet |
| `POST` | `/wallets` | Buat dompet `{name, type, initialBalance?}` |
| `PATCH` | `/wallets/:id` | Update `{name?, type?, archived?}` |
| `DELETE` | `/wallets/:id` | Hapus (gagal jika sudah ada transaksi) |

Tipe dompet: `cash`, `bank`, `ewallet`, `savings`

### Categories
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `GET` | `/categories` | Semua kategori (`?type=income` atau `?type=expense`) |
| `POST` | `/categories` | Buat `{name, type, icon?, colorHex?}` |
| `DELETE` | `/categories/:id` | Hapus (gagal jika sudah dipakai transaksi) |

### Transactions
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `GET` | `/transactions` | List + filter `?month=2026-11&type=expense&categoryId=...&walletId=...&search=...&page=1&pageSize=20` |
| `GET` | `/transactions/:id` | Detail transaksi |
| `POST` | `/transactions` | Buat `{type, amount, walletId, categoryId, date?, note?}` |
| `PUT` | `/transactions/:id` | Update (semua field opsional kecuali yang diubah) |
| `DELETE` | `/transactions/:id` | Hapus (saldo dompet otomatis dikembalikan) |

### Budgets
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `GET` | `/budgets` | List anggaran bulan ini (`?month=2026-11`) |
| `POST` | `/budgets` | Buat/update `{categoryId, month, amount}` (upsert) |
| `PUT` | `/budgets/:id` | Update limit `{amount}` |

### Summary
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `GET` | `/summary` | Ringkasan bulan (`?month=2026-11`) |
| `GET` | `/summary/history` | Riwayat bulanan (`?months=6&endMonth=2026-11`) |
| `GET` | `/income-sources` | Detail pemasukan bulan tertentu |

### Recurring Transactions
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `GET` | `/recurring` | Daftar transaksi berulang |
| `POST` | `/recurring` | Buat `{walletId, categoryId, type, amount, frequency, nextRunAt, note?}` |
| `PATCH` | `/recurring/:id` | Update `{amount?, frequency?, nextRunAt?, active?, note?}` |
| `DELETE` | `/recurring/:id` | Hapus |
| `POST` | `/recurring/run` | Trigger manual proses recurring |

### Health Check
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `GET` | `/health` | `{"status": "ok", "time": "..."}` |

> Semua endpoint kecuali `/auth/register`, `/auth/login`, dan `/health` membutuhkan header `Authorization: Bearer <token>`.

---

## 🌐 Deploy

### Opsi 1: Render.com (Gratis ⭐)

1. Push ke GitHub
2. Buka [render.com](https://render.com) → New → **Blueprint**
3. Connect repo, arahkan ke folder `backend/`
4. File `render.yaml` sudah disiapkan — otomatis buat database + web service
5. Set `CORS_ORIGIN` ke URL frontend kamu

### Opsi 2: Railway

1. Buka [railway.app](https://railway.app) → New Project
2. Add **PostgreSQL** database
3. Add **GitHub repo**, set root directory ke `backend/`
4. Set environment variables:
   - `DATABASE_URL` → salin dari service PostgreSQL
   - `JWT_SECRET` → generate string acak
   - `PORT` = `8080`
   - `CORS_ORIGIN` = URL frontend

### Opsi 3: Docker

```bash
# Build image
docker build -t catatkeuangan-backend ./backend

# Jalankan (pastikan PostgreSQL sudah berjalan)
docker run -d -p 8080:8080 \
  -e DATABASE_URL=postgres://user:pass@host:5432/keuangan \
  -e JWT_SECRET=secret-yang-aman \
  -e CORS_ORIGIN=http://localhost:3000 \
  catatkeuangan-backend
```

### Opsi 4: Docker Compose (Backend + Frontend + DB)

Dari root project:
```bash
# Salin environment
cp .env.example .env

# Edit .env sesuai kebutuhan
# Lalu jalankan semuanya
docker compose up -d
```

Ini akan menjalankan:
- PostgreSQL di port `5432`
- Backend di port `8080`
- Frontend di port `3000`

### Opsi 5: Heroku

```bash
heroku create catatkeuangan-api
heroku addons:create heroku-postgresql:essential-0
heroku config:set JWT_SECRET=$(openssl rand -hex 32)
heroku config:set CORS_ORIGIN=https://frontend-kamu.vercel.app
git push heroku main
```

> File `Procfile` sudah disiapkan.

---

## 💡 Tips & Trik

### 🏃 Menjalankan Pertama Kali

1. **Pastikan PostgreSQL aktif** sebelum start server
2. **Tidak perlu jalankan `schema.sql` manual** — server otomatis membuat tabel saat start (`SCHEMA_SQL` di `server.js`)
3. Set `SEED_DEMO=true` di `.env` untuk mendapat akun demo:
   - Email: `demo@catatkeuangan.id`
   - Password: `demo12345`
4. **Cek koneksi:** `curl http://localhost:8080/api/health` → harus dapat `{"status":"ok"}`

### 🔧 Development

- **Auto-restart:** Gunakan `npm run dev` yang pakai `node --watch` — otomatis restart saat file berubah
- **Test API cepat:** Pakai tools seperti:
  - [Thunder Client](https://www.thunderclient.com/) (VS Code extension)
  - [Postman](https://www.postman.com/)
  - `curl` di terminal
- **Login lewat curl:**
  ```bash
  curl -X POST http://localhost:8080/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"demo@catatkeuangan.id","password":"demo12345"}'
  ```
  Simpan `token` yang didapat, lalu pakai di request lain:
  ```bash
  curl http://localhost:8080/api/wallets \
    -H "Authorization: Bearer TOKEN_KAMU_DISINI"
  ```

### 🔒 Keamanan Production

| ⚠️ | Yang harus dilakukan |
|----|----------------------|
| 🔑 | **Ganti JWT_SECRET** dengan string acak panjang (≥32 karakter): `openssl rand -hex 32` |
| 🌐 | **Set CORS_ORIGIN** hanya ke domain frontend kamu, jangan biarkan `*` |
| 🔒 | **Gunakan SSL** (HTTPS) untuk semua koneksi |
| 📊 | **Set `NODE_ENV=production`** |
| 🚫 | **Set `SEED_DEMO=false`** di production |
| 🗄️ | Gunakan **managed PostgreSQL** (Render, Railway, Supabase, Neon) agar ada backup otomatis |

### ⚠️ Masalah Umum

| Masalah | Solusi |
|---------|--------|
| `ECONNREFUSED` saat start | PostgreSQL belum jalan. Start dulu: `pg_ctl start` atau `sudo service postgresql start` |
| `relation "users" does not exist` | Biasanya koneksi database salah. Cek `DATABASE_URL` di `.env` |
| `JWT_SECRET wajib diisi di production` | Set `JWT_SECRET` di environment. Ini error protektif di `NODE_ENV=production` |
| `email sudah terdaftar` (409) | Email sudah ada. Pakai email lain atau login |
| `CORS error` di browser | Tambahkan URL frontend ke `CORS_ORIGIN`. Contoh: `CORS_ORIGIN=http://localhost:5173` |
| Port 8080 sudah dipakai | Ubah `PORT` di `.env` atau kill proses yang pakai port itu |

### 🗄️ Database Tips

- **Cek saldo konsisten:** Jalankan query `SELECT * FROM v_wallet_balance_audit;` — jika hasilnya kosong, semua saldo sinkron
- **Reset database:** Drop dan buat ulang:
  ```bash
  dropdb keuangan && createdb keuangan
  ```
  Lalu restart server — skema otomatis dibuat ulang
- **Backup:**
  ```bash
  pg_dump keuangan > backup.sql
  ```
- **Restore:**
  ```bash
  psql keuangan < backup.sql
  ```

### 📈 Performance

- Sudah ada **indeks** di kolom yang sering di-query (`user_id`, `transaction_date`, `category_id`)
- Semua operasi transaksi menggunakan **database transaction** (`BEGIN/COMMIT/ROLLBACK`) untuk konsistensi
- Wallet di-lock dengan **FOR UPDATE** saat ada transaksi bersamaan — aman dari race condition


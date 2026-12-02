# CatatKeuangan (fullstack)

- `catatkeuangan-app/` — frontend React + Vite + Tailwind
- `catatkeuangan-next/` _ Frontend	Next.js 16 (Pages Router) + React 19 + CSS Modules
- `backend/` — backend Express + PostgreSQL (`server.js`, `schema.sql`)

Langkah menjalankan ada di `catatkeuangan-app/README.md`.




# Keuangan

Website Aplikasi Yang Catatan Daftar Pemasukan dan Pengeluaran Seseorang. Mahasiswa bisa mencatat pemasukan untuk dapat managemen uang untuk melihat sebuah pengeluaran perbulan.

Mini project Workshop JavaScript, dikerjakan oleh:

| Nama | ----- |
| --- | --- |
| Satria Adidarma Herrinta | Junior |
|Keresahan pribadi|

![Halaman daftar Langganan](Docs/screenshots/Home.png)

## Fitur

- **Akun:** daftar dan masuk dengan email dan password. Password disimpan sebagai hash bcrypt, dan sesi memakai JWT.
- **Data per user:** setiap user hanya bisa melihat dan mengubah Daftar Langganan sendiri.
- **CRUD barang:** tambah, lihat, ubah, dan hapus. Penghapusan selalu dikonfirmasi dulu.
- **Cari, filter, urutkan:** cari Langganan nama , filter per kategori, dan urutkan menurut terbaru.
- **Responsif:** nyaman dipakai di HP maupun laptop.

<table>
  <tr>
    <td><img src="" alt="Halaman daftar" /></td>
    <td><img src="" alt="Form ubah barang" /></td>
    <td width="28%"><img src="" alt="Tampilan HP" /></td>
  </tr>
</table>

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Frontend | Next.js 16 (Pages Router), React 19, CSS Modules, font Inter dan Space Grotesk  |
| Backend | NestJS 10, class-validator, @nestjs/jwt, bcrypt |
| Database | PostgreSQL dengan Prisma ORM 6 |


## Menjalankan di lokal

Yang perlu disiapkan: **Node.js 20+** dan **PostgreSQL** (dikembangkan dengan versi 19).

### 1. Buat database

```bash
psql -U postgres -c "CREATE DATABASE keuangan;"
```

Cara lain: buat database `Langganku` lewat pgAdmin.

### 2. Backend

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



### 2. Front end
# 💰 CatatKeuangan — Aplikasi Pencatat Keuangan Pribadi

Aplikasi fullstack pencatat keuangan pribadi dengan fitur dashboard, transaksi, anggaran, dan manajemen dompet.

| Frontend | Backend | Database |
|----------|---------|----------|
| React 18 + Vite + Tailwind CSS | Express.js + JWT | PostgreSQL 13+ |

---

## 📋 Daftar Isi

- [Fitur Utama](#-fitur-utama)
- [Prasyarat](#-prasyarat)
- [Cara Menjalankan (Manual)](#-cara-menjalankan-manual)
- [Cara Menjalankan (Docker Compose)](#-cara-menjalankan-docker-compose)
- [Akun Demo](#-akun-demo)
- [Struktur Project](#-struktur-project)
- [Deploy ke Production](#-deploy-ke-production)
- [Troubleshooting](#-troubleshooting)
- [Tips Tambahan](#-tips-tambahan)
- [Dokumentasi Lanjutan](#-dokumentasi-lanjutan)

---

## ✨ Fitur Utama

- 🔐 Register & Login dengan JWT
- 📊 Dashboard ringkasan keuangan + grafik 6 bulan
- 💳 Kelola dompet (Cash, Bank, E-Wallet, Tabungan)
- 📝 Catat pemasukan & pengeluaran
- 💰 Anggaran bulanan per kategori
- 🔄 Transaksi berulang otomatis (harian/mingguan/bulanan)
- 🎨 Desain modern tema Lavender Cloud

---

## 📌 Prasyarat

Pastikan software berikut sudah terinstall di komputer kamu:

### Tanpa Docker:

| Software | Versi Minimum | Cara Cek | Download |
|----------|--------------|----------|----------|
| **Node.js** | v18+ (disarankan v20 LTS) | `node -v` | [nodejs.org](https://nodejs.org/) |
| **npm** | v9+ (bawaan Node.js) | `npm -v` | Sudah termasuk di Node.js |
| **PostgreSQL** | v13+ | `psql --version` | [postgresql.org](https://www.postgresql.org/download/) |

### Dengan Docker:

| Software | Cara Cek | Download |
|----------|----------|----------|
| **Docker Desktop** | `docker -v` | [docker.com](https://www.docker.com/products/docker-desktop/) |
| **Docker Compose** | `docker compose version` | Sudah termasuk di Docker Desktop |

---

## 🚀 Cara Menjalankan (Manual)

### Langkah 1: Siapkan Database PostgreSQL

```bash
# Buka terminal / command prompt

# Buat database baru
createdb keuangan
```

> **Windows:** Jika `createdb` tidak dikenali, buka **pgAdmin** → klik kanan Databases → Create → Database → isi nama `keuangan` → Save.

> **Alternatif pakai psql:**
> ```bash
> psql -U postgres
> CREATE DATABASE keuangan;
> \q
> ```

---

### Langkah 2: Jalankan Backend

Buka **Terminal 1** (biarkan tetap terbuka):

```bash
# Masuk ke folder backend
cd backend

# Install dependencies
npm install

# Salin file environment
cp .env.example .env
```

**Edit file `backend/.env`** — sesuaikan dengan pengaturan PostgreSQL kamu:

```env
# Ganti user, password, dan nama database sesuai milikmu
DATABASE_URL=postgres://postgres:password_kamu@localhost:5432/keuangan

# Ganti dengan string acak yang panjang (minimal 32 karakter)
JWT_SECRET=rahasia-kamu-yang-panjang-dan-aman-sekali-123

# Port server backend
PORT=8080

# Buat akun demo dengan data contoh
SEED_DEMO=true

# (Opsional) Batasi akses CORS ke frontend saja
# CORS_ORIGIN=http://localhost:5173
```

```bash
# Jalankan server backend
npm run dev
```

✅ Jika berhasil, akan muncul:
```
Skema database siap.
Data demo dibuat -> demo@catatkeuangan.id / demo12345
Server berjalan di http://localhost:8080
```

> **Jangan tutup terminal ini!** Backend harus tetap jalan selama menggunakan website.

---

### Langkah 3: Jalankan Frontend

Buka **Terminal 2** (terminal baru, jangan tutup Terminal 1):

```bash
# Masuk ke folder frontend
cd catatkeuangan-app

# Install dependencies
npm install

# Jalankan dev server
npm run dev
```

✅ Jika berhasil, akan muncul:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

---

### Langkah 4: Buka di Browser

🌐 Buka **http://localhost:5173** di browser kamu.

Login dengan akun demo:
- **Email:** `demo@catatkeuangan.id`
- **Password:** `demo12345`

🎉 **Selesai! Website sudah berjalan.**

---

## 🐳 Cara Menjalankan (Docker Compose)

Cara ini paling praktis — semua (database, backend, frontend) langsung jalan dalam satu perintah.

```bash
# 1. Salin file environment
cp .env.example .env

# 2. (Opsional) Edit .env jika perlu mengubah password atau port

# 3. Jalankan semuanya
docker compose up -d
```

Tunggu beberapa saat sampai semua container ready, lalu buka:

| Komponen | URL |
|----------|-----|
| 🌐 **Frontend** | http://localhost:3000 |
| 🗄️ **Backend API** | http://localhost:8080 |
| 🐘 **PostgreSQL** | localhost:5432 |

```bash
# Lihat log semua service
docker compose logs -f

# Hentikan semua service
docker compose down

# Hentikan dan hapus data database
docker compose down -v
```

---

## 🎭 Akun Demo

Jika `SEED_DEMO=true` di konfigurasi backend:

| | |
|---|---|
| 📧 **Email** | `demo@catatkeuangan.id` |
| 🔑 **Password** | `demo12345` |
| 👤 **Nama** | Satria |

Akun demo sudah dilengkapi dengan:
- 4 dompet (BCA Utama, GoPay, Tunai, Tabungan Darurat)
- 10 kategori (Makanan, Transportasi, Belanja, dll)
- Transaksi contoh 6 bulan terakhir
- Anggaran bulanan

---

## 📁 Struktur Project

```
catatkeuangan-fullstack/
│
├── 📂 backend/                    # Server API
│   ├── server.js                  # Semua logic backend (routes, auth, cron)
│   ├── schema.sql                 # Skema database lengkap
│   ├── package.json               # Dependencies backend
│   ├── .env.example               # Template environment variables
│   ├── Dockerfile                 # Docker image backend
│   ├── Procfile                   # Untuk Railway / Heroku
│   ├── render.yaml                # Blueprint Render.com
│   └── README.md                  # 📖 Dokumentasi backend & API
│
├── 📂 catatkeuangan-app/          # Aplikasi Frontend
│   ├── src/
│   │   ├── api/                   # HTTP client & endpoint modules
│   │   ├── components/            # Komponen UI reusable
│   │   ├── hooks/                 # Custom React hooks
│   │   ├── pages/                 # Halaman-halaman utama
│   │   ├── utils/                 # Helper functions
│   │   ├── App.jsx                # Root routing
│   │   └── main.jsx               # Entry point
│   ├── package.json               # Dependencies frontend
│   ├── vite.config.js             # Konfigurasi Vite + API proxy
│   ├── tailwind.config.js         # Konfigurasi Tailwind CSS
│   ├── Dockerfile                 # Multi-stage Docker build + nginx
│   ├── nginx.conf                 # Nginx config untuk SPA
│   ├── vercel.json                # Deploy ke Vercel
│   ├── netlify.toml               # Deploy ke Netlify
│   └── README.md                  # 📖 Dokumentasi frontend
│
├── docker-compose.yml             # 🐳 Jalankan semuanya sekaligus
├── .env.example                   # Template env vars docker-compose
└── README.md                      # 📖 File ini
```

---

## 🌐 Deploy ke Production

### Rekomendasi Platform (Gratis)

| Komponen | Platform | Biaya |
|----------|----------|-------|
| **Frontend** | [Vercel](https://vercel.com) atau [Netlify](https://netlify.com) | Gratis |
| **Backend** | [Render](https://render.com) atau [Railway](https://railway.app) | Gratis (tier free) |
| **Database** | [Neon](https://neon.tech) atau [Supabase](https://supabase.com) | Gratis (tier free) |

### Langkah Singkat Deploy

#### 1️⃣ Deploy Database (Neon — contoh)
1. Daftar di [neon.tech](https://neon.tech)
2. Buat project baru → dapat **connection string**
3. Simpan connection string (nanti dipakai backend)

#### 2️⃣ Deploy Backend (Render — contoh)
1. Push kode ke GitHub
2. Buka [render.com](https://render.com) → New → Web Service
3. Connect repo GitHub, set **Root Directory** ke `backend`
4. Set environment variables:
   - `DATABASE_URL` = connection string dari Neon
   - `JWT_SECRET` = string acak panjang (pakai: `openssl rand -hex 32`)
   - `PORT` = `8080`
   - `NODE_ENV` = `production`
   - `CORS_ORIGIN` = URL frontend (nanti diisi setelah deploy frontend)
5. Deploy!

#### 3️⃣ Deploy Frontend (Vercel — contoh)
1. Buka [vercel.com](https://vercel.com) → Import project dari GitHub
2. Set **Root Directory** ke `catatkeuangan-app`
3. Set environment variable:
   - `VITE_API_BASE_URL` = URL backend dari Render (misal: `https://catatkeuangan-api.onrender.com/api`)
4. Deploy!

#### 4️⃣ Update CORS di Backend
Kembali ke Render → edit environment variable:
- `CORS_ORIGIN` = URL frontend dari Vercel (misal: `https://catatkeuangan.vercel.app`)

✅ Selesai! Website kamu sudah live di internet.

---

## 🔧 Troubleshooting

### Backend tidak mau start

| Error | Penyebab | Solusi |
|-------|----------|--------|
| `ECONNREFUSED 127.0.0.1:5432` | PostgreSQL belum jalan | Start PostgreSQL dulu. **Windows:** buka Services → cari PostgreSQL → Start |
| `password authentication failed` | Password salah | Cek password di `DATABASE_URL` di file `.env` |
| `database "keuangan" does not exist` | Database belum dibuat | Jalankan `createdb keuangan` atau buat lewat pgAdmin |
| `JWT_SECRET wajib diisi` | Env var tidak di-set saat production | Isi `JWT_SECRET` di `.env` |
| `Port 8080 already in use` | Port sudah dipakai | Ganti `PORT` di `.env` atau kill proses yang pakai port 8080 |

### Frontend tidak mau start

| Error | Penyebab | Solusi |
|-------|----------|--------|
| `npm ERR! enoent` | Belum di folder yang benar | Pastikan sudah `cd catatkeuangan-app` |
| `Module not found` | Dependencies belum di-install | Jalankan `npm install` dulu |
| `Port 5173 already in use` | Port sudah dipakai | Vite otomatis pakai port lain, atau kill proses lama |

### Website tampil tapi tidak bisa login / data kosong

| Gejala | Penyebab | Solusi |
|--------|----------|--------|
| Muncul error "Network Error" | Backend tidak jalan | Pastikan Terminal 1 (backend) masih aktif |
| Login gagal 401 | Akun belum ada | Set `SEED_DEMO=true` di `.env` backend, restart |
| CORS error di console | Origin tidak diizinkan | Tambahkan `CORS_ORIGIN=http://localhost:5173` di `.env` backend |
| Halaman blank | Build error | Cek terminal frontend ada error tidak. Coba `npm run dev` ulang |

---

## 💡 Tips Tambahan

### ⚡ Tips Menjalankan Cepat (Sehari-hari)

Setelah setup pertama selesai, kamu cuma perlu jalankan 2 perintah ini setiap kali mau buka website:

**Terminal 1:**
```bash
cd backend && npm run dev
```

**Terminal 2:**
```bash
cd catatkeuangan-app && npm run dev
```

### 🖥️ Tips untuk Windows

- **Buka 2 terminal sekaligus:** Di VS Code, buka Terminal → klik tombol `+` untuk terminal baru. Atau pakai Windows Terminal dengan tabs.
- **`cp` tidak dikenali?** Gunakan `copy` sebagai pengganti:
  ```cmd
  copy .env.example .env
  ```
- **`createdb` tidak dikenali?** Tambahkan folder `bin` PostgreSQL ke PATH, atau buat database lewat **pgAdmin**.
- **PostgreSQL tidak jalan?** Tekan `Win+R` → ketik `services.msc` → cari `postgresql` → klik kanan → Start.

### 🔐 Tips Keamanan (Production)

- ❗ **Ganti JWT_SECRET** — jangan pakai default. Generate: `openssl rand -hex 32`
- ❗ **Set CORS_ORIGIN** — jangan biarkan `*`, batasi ke domain frontend saja
- ❗ **Pakai HTTPS** di production
- ❗ **Set `SEED_DEMO=false`** di production — akun demo tidak perlu ada
- ❗ **Pakai managed database** (Neon/Supabase) supaya ada backup otomatis

### 📱 Akses dari HP (di jaringan yang sama)

1. Lihat IP komputer: `ipconfig` (Windows) atau `ifconfig` (Mac/Linux)
2. Buka di HP: `http://IP_KOMPUTER:5173`
3. Pastikan firewall tidak memblokir port 5173 dan 8080

### 🧹 Reset Data / Mulai dari Awal

```bash
# Hapus dan buat ulang database
dropdb keuangan
createdb keuangan

# Restart backend — skema & data demo otomatis dibuat ulang
cd backend && npm run dev
```

---

## 📖 Dokumentasi Lanjutan

Untuk informasi lebih detail:

- 📂 **[Frontend README](./catatkeuangan-app/README.md)** — Struktur komponen, build, deploy options, kustomisasi tema
- 🗄️ **[Backend README](./backend/README.md)** — API endpoints lengkap, arsitektur database, query tips

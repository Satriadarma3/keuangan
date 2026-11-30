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

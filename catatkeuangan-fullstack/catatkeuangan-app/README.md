# 💰 CatatKeuangan — Frontend

Aplikasi pencatat keuangan pribadi berbasis **React 18 + Vite + Tailwind CSS**.  
Desain dengan tema **Lavender Cloud** yang clean dan modern.

---

## 📋 Daftar Isi

- [Fitur](#-fitur)
- [Tech Stack](#-tech-stack)
- [Struktur Folder](#-struktur-folder)
- [Prasyarat](#-prasyarat)
- [Instalasi & Menjalankan Lokal](#-instalasi--menjalankan-lokal)
- [Environment Variables](#-environment-variables)
- [Build untuk Production](#-build-untuk-production)
- [Deploy](#-deploy)
- [Tips & Trik](#-tips--trik)

---

## ✨ Fitur

| Halaman | Deskripsi |
|---------|-----------|
| **Login / Register** | Autentikasi dengan JWT, form validasi lengkap |
| **Dashboard** | Ringkasan pendapatan, pengeluaran, saldo, grafik 6 bulan |
| **Transaksi** | Daftar transaksi dengan filter (bulan, tipe, kategori, cari), pagination |
| **Catat Transaksi** | Tambah pemasukan/pengeluaran dengan pilih dompet & kategori |
| **Anggaran** | Budget bulanan per kategori dengan progress bar |
| **Dompet** | Kelola dompet (cash, bank, e-wallet, tabungan) |

---

## 🛠 Tech Stack

| Teknologi | Versi | Fungsi |
|-----------|-------|--------|
| **React** | ^18.3 | Library UI |
| **React Router** | ^6.26 | Routing SPA |
| **Vite** | ^5.4 | Build tool & dev server |
| **Tailwind CSS** | ^3.4 | Utility-first CSS |
| **PostCSS** | ^8.4 | CSS processing |

---

## 📁 Struktur Folder

```
catatkeuangan-app/
├── public/                   # Static assets
├── src/
│   ├── api/                  # HTTP client & endpoint modules
│   │   ├── client.js         # Base fetch wrapper (token, error handling)
│   │   ├── auth.js           # Login, register, profil
│   │   ├── transactions.js   # CRUD transaksi
│   │   ├── wallets.js        # CRUD dompet
│   │   ├── categories.js     # Ambil kategori
│   │   ├── budgets.js        # CRUD anggaran
│   │   └── summary.js        # Ringkasan & riwayat
│   ├── components/           # Komponen reusable
│   │   ├── Navbar.jsx        # Navigasi utama
│   │   ├── QuickAddModal.jsx # Modal tambah transaksi cepat
│   │   ├── StatCard.jsx      # Kartu statistik
│   │   ├── TransactionRow.jsx
│   │   ├── WalletCard.jsx
│   │   ├── ProgressBar.jsx
│   │   └── BackgroundPattern.jsx
│   ├── hooks/                # Custom React hooks
│   │   ├── useApi.js         # Hook fetch data + loading state
│   │   └── useTransactionForm.js
│   ├── pages/                # Halaman-halaman utama
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Transactions.jsx
│   │   ├── AddTransaction.jsx
│   │   ├── Budget.jsx
│   │   ├── Wallets.jsx
│   │   └── Success.jsx
│   ├── utils/
│   │   └── format.js         # Formatter mata uang & tanggal
│   ├── App.jsx               # Root routing
│   ├── main.jsx              # Entry point
│   └── index.css             # Tailwind directives
├── index.html
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
├── vercel.json               # Config deploy Vercel
├── netlify.toml              # Config deploy Netlify
├── nginx.conf                # Config nginx untuk Docker
├── Dockerfile                # Multi-stage Docker build
├── .env.example
└── package.json
```

---

## 📌 Prasyarat

- **Node.js** ≥ 18 (disarankan v20 LTS)
- **npm** ≥ 9 (bawaan Node.js)
- Backend sudah berjalan di `http://localhost:8080` (lihat README backend)

---

## 🚀 Instalasi & Menjalankan Lokal

```bash
# 1. Masuk ke folder frontend
cd catatkeuangan-app

# 2. Install dependencies
npm install

# 3. (Opsional) Salin environment variable
cp .env.example .env.local

# 4. Jalankan dev server
npm run dev
```

Buka browser di **http://localhost:5173**

> **Catatan:** Vite secara otomatis mem-proxy request `/api/*` ke `http://localhost:8080` saat development (sudah dikonfigurasi di `vite.config.js`). Jadi pastikan backend sudah jalan duluan!

---

## 🔑 Environment Variables

| Variable | Default | Keterangan |
|----------|---------|------------|
| `VITE_API_BASE_URL` | `/api` | URL base API backend. Saat development biarkan default (Vite proxy yang handle). Saat production, isi dengan URL backend lengkap, misal `https://api.catatkeuangan.id/api` |

**Penting:** Variable Vite harus diawali `VITE_` agar bisa diakses di kode frontend.

---

## 📦 Build untuk Production

```bash
# Build optimized
npm run build

# Preview hasil build
npm run preview
```

Hasil build ada di folder `dist/`. Folder ini yang di-deploy ke hosting static.

---

## 🌐 Deploy

### Opsi 1: Vercel (Paling Mudah ⭐)

1. Push kode ke GitHub
2. Buka [vercel.com](https://vercel.com) → Import project
3. Set **Root Directory** ke `catatkeuangan-app`
4. Set **Environment Variable:**
   - `VITE_API_BASE_URL` = URL backend kamu (misal `https://catatkeuangan-api.onrender.com/api`)
5. Klik **Deploy**!

> File `vercel.json` sudah disiapkan untuk handle SPA routing.

### Opsi 2: Netlify

1. Push ke GitHub
2. Buka [netlify.com](https://netlify.com) → New site from Git
3. Set **Base directory:** `catatkeuangan-app`
4. **Build command:** `npm run build`
5. **Publish directory:** `dist`
6. Set env var `VITE_API_BASE_URL`

> File `netlify.toml` sudah disiapkan.

### Opsi 3: Docker

```bash
# Build image
docker build -t catatkeuangan-frontend \
  --build-arg VITE_API_BASE_URL=https://api.catatkeuangan.id/api \
  ./catatkeuangan-app

# Jalankan
docker run -d -p 3000:80 catatkeuangan-frontend
```

Buka **http://localhost:3000**

### Opsi 4: Static Hosting (Firebase, Cloudflare Pages, dsb)

Upload isi folder `dist/` dan pastikan semua route fallback ke `index.html` (SPA routing).

---

## 💡 Tips & Trik

### 🏃 Menjalankan Pertama Kali

1. **Jalankan backend dulu** sebelum frontend — frontend butuh API backend untuk berfungsi
2. **Akun demo:** Jika backend sudah seed demo data, login dengan:
   - Email: `demo@catatkeuangan.id`
   - Password: `demo12345`

### 🔧 Development

- **Hot Module Replacement (HMR):** Vite otomatis refresh browser saat kamu edit file — tidak perlu reload manual
- **Cek koneksi API:** Kalau dapat error "Network Error", pastikan:
  - Backend sudah berjalan di port 8080
  - Tidak ada firewall yang memblokir
- **React DevTools:** Install extension [React Developer Tools](https://react.dev/learn/react-developer-tools) di browser untuk debugging yang lebih mudah
- **Tailwind IntelliSense:** Pakai extension [Tailwind CSS IntelliSense](https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss) di VS Code untuk autocomplete class

### ⚠️ Masalah Umum

| Masalah | Solusi |
|---------|--------|
| Halaman blank setelah build | Pastikan `base` di `vite.config.js` sesuai (default `/` sudah benar) |
| Login gagal / 401 | Cek apakah backend jalan dan `VITE_API_BASE_URL` benar |
| Routing error di production | Pastikan hosting sudah dikonfigurasi untuk SPA fallback (semua route → `index.html`) |
| `CORS error` di console | Set `CORS_ORIGIN` di backend agar cocok dengan URL frontend |
| Tailwind style tidak muncul | Jalankan `npm run dev` ulang — kadang perlu restart Vite |

### 🎨 Kustomisasi Tema

Warna tema "Lavender Cloud" bisa diubah di `tailwind.config.js`:
- `page` — warna background utama
- `brand` — warna aksen utama (ungu)
- `teal` — warna aksen sekunder

### 📱 Responsive

Aplikasi sudah responsive dan bisa dipakai di mobile. Navbar berubah menjadi bottom navigation di layar kecil.

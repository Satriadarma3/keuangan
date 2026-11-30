# CatatKeuangan — Frontend

Hasil konversi desain (Lavender Cloud) ke kode React. Dipakai sebagai
acuan untuk membangun backend: struktur data, endpoint, dan di mana
tiap data dipakai di UI.

## Menjalankan (frontend + backend)

Folder `../backend` berisi backend Express + PostgreSQL yang sudah mengikuti
kontrak API di bawah ini.

```bash
# 1. Database
createdb keuangan
psql -d keuangan -f ../backend/schema.sql      # opsional, server juga membuat tabel otomatis

# 2. Backend (port 8080)
cd ../backend
npm install
cp .env.example .env                           # isi DATABASE_URL dan JWT_SECRET
npm start

# 3. Frontend (port 5173, proxy /api -> http://localhost:8080)
cd ../catatkeuangan-app
npm install
npm run dev
```

Dengan `SEED_DEMO=true` di `.env`, backend membuat akun demo beserta data
contoh: **demo@catatkeuangan.id / demo12345**. Ubah `VITE_API_BASE_URL`
kalau backend jalan di alamat lain.

Semua halaman sekarang memakai API (tidak ada lagi data contoh di frontend).
Rute selain `/login` hanya bisa dibuka jika sudah login; token yang
kedaluwarsa otomatis mengembalikan ke halaman login.

## Struktur proyek

```
src/
  api/          fungsi fetch per fitur (auth, transactions, budgets, wallets, summary)
  hooks/        useApi (ambil data) dan useTransactionForm (form catat transaksi)
  components/   komponen bersama (Navbar, kartu, baris transaksi, dll)
  pages/        satu file per halaman/rute
  utils/format.js  format Rupiah dan tanggal Indonesia
```

## Model data

```ts
User {
  id: string
  name: string
  email: string
}

Wallet {
  id: string
  name: string
  type: 'bank' | 'ewallet' | 'cash' | 'savings'
  balance: number
}

Category {
  id: string
  name: string
  type: 'income' | 'expense'
}

Transaction {
  id: string
  type: 'income' | 'expense'
  amount: number        // dalam Rupiah, bilangan bulat
  categoryId: string
  categoryName: string  // disertakan agar frontend tidak perlu join
  walletId: string
  walletName: string
  date: string           // ISO "YYYY-MM-DD"
  note: string
}

Budget {
  id: string
  categoryId: string
  categoryName: string
  month: string           // "YYYY-MM"
  amount: number          // jumlah dialokasikan
  spent: number           // dihitung backend dari transaksi bulan tsb
}
```

## Kontrak API yang dibutuhkan

Semua request (kecuali login) mengirim header
`Authorization: Bearer <token>`.

### Auth

| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/api/auth/login` | `{ email, password }` | `{ token, user: User }` |
| GET | `/api/auth/me` | – | `User` |
| POST | `/api/auth/register` | `{ name, email, password }` | `{ token, user: User }` (tambahan, belum ada UI-nya) |

### Dompet

| Method | Path | Response |
|---|---|---|
| GET | `/api/wallets` | `Wallet[]` |
| GET | `/api/wallets/:id` | `Wallet` |

### Kategori

| Method | Path | Query | Response |
|---|---|---|---|
| GET | `/api/categories` | `type` (opsional) | `Category[]` |

### Transaksi

| Method | Path | Query/Body | Response |
|---|---|---|---|
| GET | `/api/transactions` | `month, type, categoryId, walletId, search, page` | `{ items: Transaction[], total, page, pageSize }` |
| GET | `/api/transactions/:id` | – | `Transaction` |
| POST | `/api/transactions` | `{ type, amount, categoryId, walletId, date, note }` | `Transaction` |
| PUT | `/api/transactions/:id` | sama seperti POST | `Transaction` |
| DELETE | `/api/transactions/:id` | – | `204 No Content` |

### Anggaran

| Method | Path | Query/Body | Response |
|---|---|---|---|
| GET | `/api/budgets` | `month` | `Budget[]` |
| PUT | `/api/budgets/:id` | `{ amount }` | `Budget` |
| GET | `/api/income-sources` | `month` | `[{ id, label, date, walletName, amount }]` — dipakai di halaman Anggaran untuk rincian sumber pemasukan |

### Ringkasan (Dashboard & Dompet)

| Method | Path | Query | Response |
|---|---|---|---|
| GET | `/api/summary` | `month` | `{ income, expense, balance, incomeChangePct, expenseChangePct }` |
| GET | `/api/summary/history` | `months` (default 6) | `[{ month: 'YYYY-MM', income, expense }]` — dipakai di halaman Dompet untuk riwayat sisa uang per bulan (sisa = income − expense, dihitung di frontend) |

## Pemetaan halaman → data

- **Login** (`/login`) → `POST /auth/login`
- **Dashboard** (`/`) → `GET /summary`, `GET /transactions?limit=5`, `GET /budgets`, `GET /wallets`
- **Transaksi** (`/transaksi`) → `GET /transactions` dengan filter dan paginasi
- **Anggaran** (`/anggaran`) → `GET /income-sources`, `GET /budgets`
- **Dompet** (`/dompet`) → `GET /wallets`, `GET /summary/history`
- **Catat Transaksi** (modal di desktop, halaman penuh `/catat` di mobile) → `POST /transactions`, lalu diarahkan ke `/sukses`

## Catatan desain yang dibawa ke kode

- Palet warna didefinisikan sebagai token Tailwind di `tailwind.config.js` (`brand`, `teal`, `soft`, `page`, dst.) — ubah di satu tempat untuk mengubah seluruh aplikasi.
- Latar bermotif (`BackgroundPattern.jsx`) dipakai di semua halaman kecuali Dashboard/Transaksi/Anggaran/Dompet versi desktop yang sudah punya pola serupa langsung di halaman.
- Satu set komponen (`Navbar`, `QuickAddModal`, dst.) dipakai bersama oleh versi desktop dan mobile — tata letak menyesuaikan lebar layar lewat Tailwind (`sm:`, `md:`), bukan dua kode terpisah.

## Catatan perilaku backend

- Error selalu berbentuk `{ "message": "..." }` dengan status HTTP yang sesuai.
- Tanggal transaksi: jika `date` kosong atau sama dengan hari ini, backend memakai
  waktu server saat itu (jam real-time sesuai ERD); tanggal lain disimpan pukul 12:00
  zona waktu pengguna. Semua tanggal dikembalikan sebagai `YYYY-MM-DD` menurut zona waktu pengguna.
- `POST/PUT/DELETE /transactions` mengubah saldo dompet dalam satu database transaction.
- Bulan yang belum punya anggaran otomatis menyalin anggaran bulan terakhir yang ada.
- `GET /transactions` juga mengembalikan `totalIncome` dan `totalExpense` untuk seluruh hasil filter.
- `GET /summary` : `balance` = pemasukan − pengeluaran bulan tersebut; `walletsTotal` = total saldo dompet aktif.
- Endpoint tambahan di luar kontrak: `POST /budgets`, `POST/PATCH/DELETE /wallets`,
  `POST/DELETE /categories`, `/recurring` (transaksi berulang, dijalankan cron tiap menit).

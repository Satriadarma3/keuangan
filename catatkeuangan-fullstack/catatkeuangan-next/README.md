# 💰 CatatKeuangan — Frontend (Next.js 16 Pages Router)

Frontend aplikasi pencatat keuangan pribadi berbasis **Next.js 16 (Pages Router) + React 19 + CSS Modules** dengan tema **Lavender Cloud**.

---

## 🛠 Tech Stack

| Teknologi | Versi | Fungsi |
|---|---|---|
| **Next.js** | 16 (Pages Router) | Framework React & routing berbasis file (`src/pages/`) |
| **React** | 19 | Library UI |
| **CSS Modules** | Built-in | Styling terisolasi per halaman & komponen (`*.module.css`) |

---

## 🚀 Cara Menjalankan Lokal

1. Pastikan backend sudah berjalan di `http://localhost:8080`.
2. Masuk ke folder `catatkeuangan-next`:
   ```bash
   cd catatkeuangan-next
   npm install
   cp .env.example .env.local
   npm run dev
   ```
3. Buka **http://localhost:3000** di browser.

> Request `/api/*` otomatis diteruskan ke `BACKEND_ORIGIN` (`http://localhost:8080`) lewat `rewrites` di `next.config.mjs`.

---

## 📦 Build Production

```bash
npm run build
npm start
```


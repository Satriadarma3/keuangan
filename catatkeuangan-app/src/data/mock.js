// Data contoh dipakai sebagai fallback saat backend belum siap.
// Ganti pemanggilan di tiap halaman dari MOCK_* menjadi api/*.js begitu
// backend sudah jalan.

export const MOCK_WALLETS = [
  { id: 'w1', name: 'BCA Utama', type: 'bank', balance: 12300000 },
  { id: 'w2', name: 'GoPay', type: 'ewallet', balance: 650000 },
  { id: 'w3', name: 'Tunai', type: 'cash', balance: 1200000 },
  { id: 'w4', name: 'Tabungan Darurat', type: 'savings', balance: 4300000 },
];

export const MOCK_TRANSACTIONS = [
  { id: 't1', type: 'expense', amount: 42000, categoryName: 'Makanan', walletName: 'GoPay', date: '2026-11-30', note: 'Makan siang' },
  { id: 't2', type: 'expense', amount: 26000, categoryName: 'Makanan', walletName: 'GoPay', date: '2026-11-30', note: 'Kopi pagi' },
  { id: 't3', type: 'expense', amount: 200000, categoryName: 'Tagihan', walletName: 'BCA Utama', date: '2026-11-29', note: 'Token listrik' },
  { id: 't4', type: 'expense', amount: 28000, categoryName: 'Transportasi', walletName: 'GoPay', date: '2026-11-29', note: 'Ojek online' },
  { id: 't5', type: 'expense', amount: 59000, categoryName: 'Hiburan', walletName: 'BCA Utama', date: '2026-11-28', note: 'Langganan musik' },
  { id: 't6', type: 'expense', amount: 385000, categoryName: 'Belanja', walletName: 'Tunai', date: '2026-11-27', note: 'Belanja bulanan' },
  { id: 't7', type: 'expense', amount: 150000, categoryName: 'Transportasi', walletName: 'Tunai', date: '2026-11-26', note: 'Bensin' },
  { id: 't8', type: 'income', amount: 7500000, categoryName: 'Pemasukan', walletName: 'BCA Utama', date: '2026-11-25', note: 'Gaji November' },
];

export const MOCK_INCOME_SOURCES = [
  { id: 'i1', label: 'Gaji November', date: '2026-11-25', walletName: 'BCA Utama', amount: 7500000 },
  { id: 'i2', label: 'Proyek desain freelance', date: '2026-11-12', walletName: 'BCA Utama', amount: 1500000 },
  { id: 'i3', label: 'Penjualan barang bekas', date: '2026-11-05', walletName: 'GoPay', amount: 500000 },
];

export const MOCK_BUDGETS = [
  { id: 'b1', categoryName: 'Makanan & Minuman', amount: 2000000, spent: 1850000 },
  { id: 'b2', categoryName: 'Transportasi', amount: 900000, spent: 620000 },
  { id: 'b3', categoryName: 'Belanja', amount: 1500000, spent: 1100000 },
  { id: 'b4', categoryName: 'Hiburan', amount: 500000, spent: 480000 },
  { id: 'b5', categoryName: 'Tagihan', amount: 2300000, spent: 2225000 },
  { id: 'b6', categoryName: 'Tabungan', amount: 2300000, spent: 0 },
];

export const MOCK_HISTORY = [
  { month: '2026-06', income: 8200000, expense: 5900000 },
  { month: '2026-07', income: 8500000, expense: 6400000 },
  { month: '2026-08', income: 9000000, expense: 6100000 },
  { month: '2026-09', income: 8800000, expense: 7000000 },
  { month: '2026-10', income: 8800000, expense: 6100000 },
  { month: '2026-11', income: 9500000, expense: 6275000 },
];

export const CATEGORY_LABELS_EXPENSE = ['Makanan', 'Transportasi', 'Belanja', 'Tagihan', 'Hiburan'];
export const CATEGORY_LABELS_INCOME = ['Gaji', 'Bonus', 'Hadiah', 'Lainnya'];

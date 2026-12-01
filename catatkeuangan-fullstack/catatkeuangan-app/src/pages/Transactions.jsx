import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import BackgroundPattern from '../components/BackgroundPattern';
import TransactionRow from '../components/TransactionRow';
import QuickAddModal from '../components/QuickAddModal';
import { currentMonth, formatRupiah, monthLabelId } from '../utils/format';
import { useApi } from '../hooks/useApi';
import { getTransactions } from '../api/transactions';
import { getCategories } from '../api/categories';
import { getWallets } from '../api/wallets';

const PAGE_SIZE = 20;

export default function Transactions() {
  const [month, setMonth] = useState(currentMonth);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [categoryId, setCategoryId] = useState('');
  const [walletId, setWalletId] = useState('');
  const [page, setPage] = useState(1);

  // tunggu pengguna berhenti mengetik sebelum memanggil API
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const categoriesQ = useApi(() => getCategories(), []);
  const walletsQ = useApi(() => getWallets(), []);
  const txQ = useApi(
    () =>
      getTransactions({
        month: month || undefined,
        type: filterType === 'all' ? undefined : filterType,
        categoryId,
        walletId,
        search: debouncedSearch,
        page,
        pageSize: PAGE_SIZE,
      }),
    [month, filterType, categoryId, walletId, debouncedSearch, page]
  );

  const data = txQ.data;
  const filtered = data?.items || [];
  const total = data?.total || 0;
  const totalIncome = data?.totalIncome || 0;
  const totalExpense = data?.totalExpense || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-page">
      <Navbar onOpenQuickAdd={() => setQuickAddOpen(true)} />
      <div className="relative">
        <BackgroundPattern />
        <main className="relative z-10 mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-16 pt-8 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight sm:text-[34px]">Transaksi</h1>
              <p className="mt-1.5 text-[15px] text-muted">
                Semua catatan pemasukan dan pengeluaran {month ? monthLabelId(month) : 'semua bulan'}.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="month"
                aria-label="Filter bulan"
                value={month}
                onChange={(e) => {
                  setMonth(e.target.value);
                  setPage(1);
                }}
                className="h-11 rounded-xl border border-inputBorder bg-white px-3 text-sm"
              />
              {month ? (
                <button
                  type="button"
                  onClick={() => {
                    setMonth('');
                    setPage(1);
                  }}
                  className="h-11 rounded-xl border border-inputBorder bg-white px-3.5 text-sm font-medium text-brand-text hover:bg-soft"
                >
                  Semua bulan
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMonth(currentMonth());
                    setPage(1);
                  }}
                  className="h-11 rounded-xl bg-soft px-3.5 text-sm font-semibold text-brand-dark"
                >
                  Bulan ini
                </button>
              )}
            </div>
          </div>

          <section aria-label="Ringkasan bulan ini" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1 rounded-2xl border border-border bg-white p-4">
              <span className="text-[13px] font-medium text-muted">Pemasukan</span>
              <span className="font-display text-xl font-bold text-teal-text">{formatRupiah(totalIncome)}</span>
            </div>
            <div className="flex flex-col gap-1 rounded-2xl border border-border bg-white p-4">
              <span className="text-[13px] font-medium text-muted">Pengeluaran</span>
              <span className="font-display text-xl font-bold text-brand-dark">{formatRupiah(totalExpense)}</span>
            </div>
            <div className="flex flex-col gap-1 rounded-2xl bg-soft p-4">
              <span className="text-[13px] font-medium text-brand-text">Selisih</span>
              <span className="font-display text-xl font-bold">{formatRupiah(totalIncome - totalExpense)}</span>
            </div>
          </section>

          <section aria-label="Filter transaksi" className="flex flex-wrap items-center gap-3">
            <div className="flex h-12 min-w-[260px] flex-1 items-center gap-2.5 rounded-xl border border-inputBorder bg-white px-3.5">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5B5675" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                aria-label="Cari transaksi"
                placeholder="Cari keterangan transaksi"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
              />
            </div>
            <div role="group" aria-label="Jenis transaksi" className="inline-flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'Semua' },
                { key: 'income', label: 'Pemasukan' },
                { key: 'expense', label: 'Pengeluaran' },
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={filterType === f.key}
                  onClick={() => {
                    setFilterType(f.key);
                    setPage(1);
                  }}
                  className={
                    filterType === f.key
                      ? 'h-11 rounded-xl bg-brand px-4.5 text-sm font-semibold text-white'
                      : 'h-11 rounded-xl border border-inputBorder bg-white px-4.5 text-sm font-medium text-brand-text'
                  }
                >
                  {f.label}
                </button>
              ))}
            </div>
            <select
              aria-label="Kategori"
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
              className="h-12 rounded-xl border border-inputBorder bg-white px-3.5 text-sm"
            >
              <option value="">Semua kategori</option>
              {(categoriesQ.data || []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Dompet"
              value={walletId}
              onChange={(e) => {
                setWalletId(e.target.value);
                setPage(1);
              }}
              className="h-12 rounded-xl border border-inputBorder bg-white px-3.5 text-sm"
            >
              <option value="">Semua dompet</option>
              {(walletsQ.data || []).map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </section>

          <section className="rounded-[20px] border border-border bg-white px-3">
            {filtered.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted">
                {txQ.error || (txQ.loading ? 'Memuat…' : 'Tidak ada transaksi yang cocok.')}
              </p>
            ) : (
              filtered.map((tx) => <TransactionRow key={tx.id} tx={tx} />)
            )}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-muted">
              Menampilkan {filtered.length} dari {total} transaksi
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-11 rounded-xl border border-inputBorder px-4.5 text-sm font-semibold text-brand-text disabled:border-border disabled:font-medium disabled:text-muted2 disabled:opacity-60"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="h-11 rounded-xl border border-inputBorder px-4.5 text-sm font-semibold text-brand-text disabled:border-border disabled:font-medium disabled:text-muted2 disabled:opacity-60"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </main>
      </div>
      {quickAddOpen && <QuickAddModal onClose={() => setQuickAddOpen(false)} />}
    </div>
  );
}

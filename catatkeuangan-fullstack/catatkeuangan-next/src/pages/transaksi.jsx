import { useEffect, useState } from 'react';
import RequireAuth from '../components/RequireAuth';
import Navbar from '../components/Navbar';
import BackgroundPattern from '../components/BackgroundPattern';
import TransactionRow from '../components/TransactionRow';
import QuickAddModal from '../components/QuickAddModal';
import { currentMonth, formatRupiah, monthLabelId } from '../utils/format';
import { useApi } from '../hooks/useApi';
import { getTransactions } from '../api/transactions';
import { getCategories } from '../api/categories';
import { getWallets } from '../api/wallets';
import layout from '../styles/Layout.module.css';
import styles from '../styles/Transactions.module.css';

const PAGE_SIZE = 20;

export default function TransactionsPage() {
  const [month, setMonth] = useState(currentMonth);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [categoryId, setCategoryId] = useState('');
  const [walletId, setWalletId] = useState('');
  const [page, setPage] = useState(1);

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
    <RequireAuth>
      <div className={layout.shell}>
        <Navbar onOpenQuickAdd={() => setQuickAddOpen(true)} />
        <div className={layout.contentWrap}>
          <BackgroundPattern />
          <main className={layout.main}>
            <div className={layout.pageHeader}>
              <div>
                <h1 className={layout.pageTitle}>Transaksi</h1>
                <p className={layout.pageSubtitle}>
                  Semua catatan pemasukan dan pengeluaran {month ? monthLabelId(month) : 'semua bulan'}.
                </p>
              </div>
              <div className={styles.monthBar}>
                <input
                  type="month"
                  aria-label="Filter bulan"
                  value={month}
                  onChange={(e) => {
                    setMonth(e.target.value);
                    setPage(1);
                  }}
                  className={styles.monthInput}
                />
                {month ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMonth('');
                      setPage(1);
                    }}
                    className={styles.monthBtn}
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
                    className={styles.monthBtnActive}
                  >
                    Bulan ini
                  </button>
                )}
              </div>
            </div>

            <section aria-label="Ringkasan bulan ini" className={styles.summaryGrid}>
              <div className={styles.summaryCard}>
                <span className={styles.summaryLabel}>Pemasukan</span>
                <span className={styles.summaryValTeal}>{formatRupiah(totalIncome)}</span>
              </div>
              <div className={styles.summaryCard}>
                <span className={styles.summaryLabel}>Pengeluaran</span>
                <span className={styles.summaryValBrand}>{formatRupiah(totalExpense)}</span>
              </div>
              <div className={styles.summaryCardSoft}>
                <span className={styles.summaryLabelBrand}>Selisih</span>
                <span className={styles.summaryValInk}>{formatRupiah(totalIncome - totalExpense)}</span>
              </div>
            </section>

            <section aria-label="Filter transaksi" className={styles.filters}>
              <div className={styles.searchBox}>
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
                  className={styles.searchInput}
                />
              </div>

              <div role="group" aria-label="Jenis transaksi" className={styles.typeGroup}>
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
                    className={filterType === f.key ? styles.typeBtnActive : styles.typeBtn}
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
                className={styles.select}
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
                className={styles.select}
              >
                <option value="">Semua dompet</option>
                {(walletsQ.data || []).map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </section>

            <section className={styles.listCard}>
              {filtered.length === 0 ? (
                <p className={styles.emptyText}>
                  {txQ.error || (txQ.loading ? 'Memuat…' : 'Tidak ada transaksi yang cocok.')}
                </p>
              ) : (
                filtered.map((tx) => <TransactionRow key={tx.id} tx={tx} />)
              )}
            </section>

            <div className={styles.pagination}>
              <span className={styles.pageInfo}>
                Menampilkan {filtered.length} dari {total} transaksi
              </span>
              <div className={styles.pageBtns}>
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={styles.pageBtn}
                >
                  Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className={styles.pageBtn}
                >
                  Berikutnya
                </button>
              </div>
            </div>
          </main>
        </div>
        {quickAddOpen && <QuickAddModal onClose={() => setQuickAddOpen(false)} />}
      </div>
    </RequireAuth>
  );
}


import { useEffect, useState } from 'react';
import Link from 'next/link';
import RequireAuth from '../components/RequireAuth';
import Navbar from '../components/Navbar';
import BackgroundPattern from '../components/BackgroundPattern';
import ProgressBar from '../components/ProgressBar';
import TransactionRow from '../components/TransactionRow';
import QuickAddModal from '../components/QuickAddModal';
import { currentMonth, formatRupiah, monthLabelId, shiftMonth } from '../utils/format';
import { useApi } from '../hooks/useApi';
import { getStoredUser } from '../api/auth';
import { getSummary } from '../api/summary';
import { getTransactions } from '../api/transactions';
import { getBudgets } from '../api/budgets';
import { getWallets } from '../api/wallets';
import layout from '../styles/Layout.module.css';
import styles from '../styles/Dashboard.module.css';

const pctText = (p) => (p === null || p === undefined ? '—' : `${p > 0 ? '+' : ''}${p}%`);

export default function DashboardPage() {
  const month = currentMonth();
  const prevLabel = monthLabelId(shiftMonth(month, -1)).split(' ')[0];
  const [firstName, setFirstName] = useState('Pengguna');
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  useEffect(() => {
    const name = getStoredUser()?.name;
    if (name) setFirstName(name.split(' ')[0]);
  }, []);

  const summaryQ = useApi(() => getSummary(month), [month]);
  const txQ = useApi(() => getTransactions({ limit: 5 }), []);
  const budgetsQ = useApi(() => getBudgets(month), [month]);
  const walletsQ = useApi(() => getWallets(), []);

  const summary = summaryQ.data || { income: 0, expense: 0, balance: 0, incomeChangePct: null, expenseChangePct: null };
  const transactions = txQ.data?.items || [];
  const budgets = (budgetsQ.data || []).filter((b) => b.categoryName !== 'Tabungan').slice(0, 3);
  const wallets = walletsQ.data || [];
  const totalSaldo = wallets.reduce((sum, w) => sum + w.balance, 0);
  const error = summaryQ.error || txQ.error || budgetsQ.error || walletsQ.error;

  return (
    <RequireAuth>
      <div className={layout.shell}>
        <Navbar onOpenQuickAdd={() => setQuickAddOpen(true)} />

        <div className={layout.contentWrap}>
          <BackgroundPattern />
          <main className={layout.main}>
            <div className={layout.pageHeader}>
              <div>
                <h1 className={layout.pageTitle}>Halo, {firstName}</h1>
                <p className={layout.pageSubtitle}>Ringkasan keuanganmu untuk {monthLabelId(month)}.</p>
              </div>
            </div>

            {error && (
              <p role="alert" className={layout.alertError}>
                {error}
              </p>
            )}

            <section aria-label="Ringkasan" className={styles.summaryGrid}>
              <div className={styles.heroCard}>
                <span aria-hidden="true" className={styles.heroRingLg} />
                <span aria-hidden="true" className={styles.heroRingSm} />
                <span className={styles.heroLabel}>Total Saldo</span>
                <span className={styles.heroValue}>{formatRupiah(totalSaldo)}</span>
                <span className={styles.heroBadge}>Tersisa {formatRupiah(summary.balance)} bulan ini</span>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <span className={styles.statIconTeal}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17 7 7 17M17 17H7V7" />
                    </svg>
                  </span>
                  <span className={styles.statLabel}>Pemasukan</span>
                </div>
                <span className={styles.statValue}>{formatRupiah(summary.income)}</span>
                <span className={styles.statDeltaTeal}>{pctText(summary.incomeChangePct)} dibanding {prevLabel}</span>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <span className={styles.statIconBrand}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M7 17 17 7M7 7h10v10" />
                    </svg>
                  </span>
                  <span className={styles.statLabel}>Pengeluaran</span>
                </div>
                <span className={styles.statValue}>{formatRupiah(summary.expense)}</span>
                <span className={styles.statDeltaBrand}>{pctText(summary.expenseChangePct)} dibanding {prevLabel}</span>
              </div>
            </section>

            <section className={styles.twoCol}>
              <div className={styles.panel}>
                <div className={styles.panelHeader}>
                  <h2 className={styles.panelTitle}>Anggaran</h2>
                  <Link href="/anggaran" className={styles.panelLink}>
                    Kelola
                  </Link>
                </div>
                {budgets.length === 0 && <p className={styles.emptyText}>Belum ada anggaran bulan ini.</p>}
                {budgets.map((b) => {
                  const pct = b.amount ? Math.round((b.spent / b.amount) * 100) : 0;
                  const near = pct >= 90;
                  return (
                    <div key={b.id} className={styles.budgetItem}>
                      <div className={styles.budgetRow}>
                        <span className={styles.budgetName}>{b.categoryName}</span>
                        <span className={styles.budgetMuted}>
                          {formatRupiah(b.spent)} / {formatRupiah(b.amount)}
                        </span>
                      </div>
                      <ProgressBar value={pct} label={b.categoryName} tone={near ? 'brand-dark' : 'brand'} />
                      <span className={near ? styles.budgetPctWarn : styles.budgetPct}>
                        {near ? `Hampir habis · ${pct}%` : `${pct}%`}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className={styles.panelCompact}>
                <div className={styles.panelHeaderTx}>
                  <h2 className={styles.panelTitle}>Transaksi Terbaru</h2>
                  <Link href="/transaksi" className={styles.panelLink}>
                    Lihat semua
                  </Link>
                </div>
                <div>
                  {transactions.length === 0 && (
                    <p className={styles.emptyText}>{txQ.loading ? 'Memuat…' : 'Belum ada transaksi.'}</p>
                  )}
                  {transactions.map((tx) => (
                    <TransactionRow key={tx.id} tx={tx} />
                  ))}
                </div>
              </div>
            </section>

            <section className={styles.walletsSection}>
              <div className={styles.panelHeader}>
                <h2 className={styles.panelTitle}>Dompet</h2>
                <Link href="/dompet" className={styles.panelLink}>
                  Kelola
                </Link>
              </div>
              <div className={styles.walletsGrid}>
                {wallets.map((w) => (
                  <div key={w.id} className={styles.walletPill}>
                    <span className={styles.walletName}>{w.name}</span>
                    <span className={styles.walletBalance}>{formatRupiah(w.balance)}</span>
                  </div>
                ))}
              </div>
            </section>
          </main>
        </div>

        {quickAddOpen && <QuickAddModal onClose={() => setQuickAddOpen(false)} />}
      </div>
    </RequireAuth>
  );
}


import { useState } from 'react';
import RequireAuth from '../components/RequireAuth';
import Navbar from '../components/Navbar';
import BackgroundPattern from '../components/BackgroundPattern';
import WalletCard from '../components/WalletCard';
import QuickAddModal from '../components/QuickAddModal';
import { currentMonth, formatRupiah, monthLabelId } from '../utils/format';
import { useApi } from '../hooks/useApi';
import { getWallets } from '../api/wallets';
import { getMonthlyHistory } from '../api/summary';
import layout from '../styles/Layout.module.css';
import styles from '../styles/Wallets.module.css';

export default function WalletsPage() {
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const walletsQ = useApi(() => getWallets(), []);
  const historyQ = useApi(() => getMonthlyHistory(6), []);
  const wallets = walletsQ.data || [];
  const history = historyQ.data || [];
  const error = walletsQ.error || historyQ.error;

  const totalSaldo = wallets.reduce((s, w) => s + w.balance, 0);
  const current = history[history.length - 1] || { month: currentMonth(), income: 0, expense: 0 };
  const sisaBulanIni = current.income - current.expense;
  const maxRemaining = Math.max(1, ...history.map((h) => h.income - h.expense));

  return (
    <RequireAuth>
      <div className={layout.shell}>
        <Navbar onOpenQuickAdd={() => setQuickAddOpen(true)} />
        <div className={layout.contentWrap}>
          <BackgroundPattern />
          <main className={layout.main}>
            <div className={layout.pageHeader}>
              <div>
                <h1 className={layout.pageTitle}>Dompet</h1>
                <p className={layout.pageSubtitle}>
                  Sisa uang tiap bulan adalah pemasukan dikurangi pengeluaran bulan yang sama.
                </p>
              </div>
            </div>

            {error && (
              <p role="alert" className={layout.alertError}>
                {error}
              </p>
            )}

            <section aria-label={`Sisa uang ${monthLabelId(current.month)}`} className={styles.remainingCard}>
              <div className={styles.remainingHeader}>
                <h2 className={styles.sectionTitle}>Sisa Uang {monthLabelId(current.month)}</h2>
                <span className={styles.pill}>Bulan ini</span>
              </div>
              <div className={styles.equationRow}>
                <div className={styles.boxTeal}>
                  <span className={styles.boxLabel}>Total Pemasukan</span>
                  <span className={styles.boxValue}>{formatRupiah(current.income)}</span>
                </div>
                <span aria-hidden="true" className={styles.op}>−</span>
                <div className={styles.boxSoft}>
                  <span className={styles.boxLabel}>Total Pengeluaran (Transaksi)</span>
                  <span className={styles.boxValue}>{formatRupiah(current.expense)}</span>
                </div>
                <span aria-hidden="true" className={styles.op}>=</span>
                <div className={styles.boxBrand}>
                  <span aria-hidden="true" className={styles.boxRing} />
                  <span className={styles.boxLabelSoft}>Sisa Uang</span>
                  <span className={styles.boxValueLg}>{formatRupiah(sisaBulanIni)}</span>
                </div>
              </div>
            </section>

            <section aria-label="Daftar dompet" className={styles.walletsSection}>
              <div className={styles.remainingHeader}>
                <h2 className={styles.sectionTitle}>Saldo per Dompet</h2>
                <span className={styles.totalText}>
                  Total saldo <strong>{formatRupiah(totalSaldo)}</strong>
                </span>
              </div>
              <div className={styles.walletsGrid}>
                {wallets.map((w) => (
                  <WalletCard key={w.id} wallet={w} />
                ))}
              </div>
            </section>

            <section className={styles.historyCard}>
              <div className={styles.historyHeader}>
                <h2 className={styles.sectionTitle}>Riwayat Sisa Uang per Bulan</h2>
                <span className={styles.historySub}>Sisa = pemasukan − pengeluaran</span>
              </div>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr className={styles.theadRow}>
                      <th className={styles.thFirst}>Bulan</th>
                      <th className={styles.thMid}>Pemasukan</th>
                      <th className={styles.thMid}>Pengeluaran</th>
                      <th className={styles.thLast}>Sisa Uang</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...history].reverse().map((h) => {
                      const remaining = h.income - h.expense;
                      const pct = (remaining / maxRemaining) * 100;
                      const isCurrent = h.month === current.month;
                      return (
                        <tr key={h.month} className={styles.tr}>
                          <td className={isCurrent ? styles.tdFirstBold : styles.tdFirst}>{monthLabelId(h.month)}</td>
                          <td className={styles.tdIncome}>{formatRupiah(h.income)}</td>
                          <td className={styles.tdExpense}>{formatRupiah(h.expense)}</td>
                          <td className={styles.tdBar}>
                            <div className={styles.barRow}>
                              <div className={styles.barTrack}>
                                <div
                                  className={`${styles.barFill} ${isCurrent ? styles.barFillCurrent : ''}`}
                                  style={{ width: `${Math.max(0, pct)}%` }}
                                />
                              </div>
                              <span className={`${styles.remVal} ${isCurrent ? styles.remValCurrent : ''}`}>
                                {formatRupiah(remaining)}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </main>
        </div>
        {quickAddOpen && <QuickAddModal onClose={() => setQuickAddOpen(false)} />}
      </div>
    </RequireAuth>
  );
}


import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import RequireAuth from '../components/RequireAuth';
import BackgroundPattern from '../components/BackgroundPattern';
import { getWallet } from '../api/wallets';
import { formatDateId, formatRupiah } from '../utils/format';
import styles from '../styles/Success.module.css';

export default function SuccessPage() {
  const router = useRouter();
  const [tx, setTx] = useState(null);
  const [wallet, setWallet] = useState(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = sessionStorage.getItem('ck_last_tx');
      if (!raw) {
        router.replace('/');
        return;
      }
      setTx(JSON.parse(raw));
    } catch {
      router.replace('/');
    }
  }, [router]);

  useEffect(() => {
    if (tx?.walletId) {
      getWallet(tx.walletId).then(setWallet).catch(() => setWallet(null));
    }
  }, [tx?.walletId]);

  if (!tx) return null;

  const walletName = wallet?.name || tx.walletName;
  const isIncome = tx.type === 'income';

  return (
    <RequireAuth>
      <div className={styles.page}>
        <BackgroundPattern />
        <header className={styles.header}>
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Kembali"
            className={styles.backBtn}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 6-6 6 6 6" />
            </svg>
          </button>
        </header>

        <main className={styles.main}>
          <span aria-hidden="true" className={styles.checkCircle}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12 5 5 9-10" />
            </svg>
          </span>

          <div className={styles.heading}>
            <h1 className={styles.title}>Transaksi Tersimpan</h1>
            <p className={styles.subtitle}>
              Catatan {isIncome ? 'pemasukan' : 'pengeluaran'}mu sudah ditambahkan ke dompet {walletName}.
            </p>
          </div>

          <div className={styles.receipt}>
            <div className={styles.receiptTop}>
              <span className={`${styles.iconBox} ${isIncome ? styles.iconIncome : styles.iconExpense}`}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {isIncome ? <path d="M17 7 7 17M17 17H7V7" /> : <path d="M4 3v7a2 2 0 0 0 2 2 2 2 0 0 0 2-2V3M6 3v18M18 21V3c-2.5 1-4 4-4 8 0 2 1 3 4 3" />}
                </svg>
              </span>
              <span className={styles.receiptInfo}>
                <span className={styles.receiptTitle}>{tx.note || tx.category}</span>
                <span className={styles.receiptMeta}>
                  {tx.category} · {walletName}
                </span>
              </span>
              <span className={styles.receiptAmount}>
                {isIncome ? '+' : '−'}
                {formatRupiah(tx.amount)}
              </span>
            </div>
            <div className={styles.divider} />
            <div className={styles.detailRow}>
              <span>Tanggal</span>
              <span>{formatDateId(tx.date)}</span>
            </div>
            <div className={styles.detailRowPad}>
              <span>Saldo {walletName} sekarang</span>
              <span className={styles.detailStrong}>{wallet ? formatRupiah(wallet.balance) : '…'}</span>
            </div>
          </div>
        </main>

        <div className={styles.actions}>
          <Link href="/" className={styles.primaryLink}>
            Kembali ke Dashboard
          </Link>
          <Link href="/catat" className={styles.secondaryLink}>
            Catat Transaksi Lain
          </Link>
        </div>
      </div>
    </RequireAuth>
  );
}


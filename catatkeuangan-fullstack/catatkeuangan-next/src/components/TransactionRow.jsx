import { formatDateId, formatRupiah } from '../utils/format';
import styles from './TransactionRow.module.css';

export default function TransactionRow({ tx }) {
  const isIncome = tx.type === 'income';
  return (
    <div className={styles.row}>
      <span className={`${styles.iconBox} ${isIncome ? styles.iconIncome : styles.iconExpense}`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {isIncome ? <path d="M17 7 7 17M17 17H7V7" /> : <path d="M7 17 17 7M7 7h10v10" />}
        </svg>
      </span>
      <span className={styles.info}>
        <span className={styles.title}>{tx.note || tx.categoryName}</span>
        <span className={styles.meta}>
          {tx.categoryName} · {tx.walletName} · {formatDateId(tx.date)}
        </span>
      </span>
      <span className={`${styles.amount} ${isIncome ? styles.amountIncome : styles.amountExpense}`}>
        {isIncome ? '+' : '−'}
        {formatRupiah(tx.amount)}
      </span>
    </div>
  );
}


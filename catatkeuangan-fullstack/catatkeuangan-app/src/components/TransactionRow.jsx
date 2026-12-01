import { formatDateId, formatRupiah } from '../utils/format';

export default function TransactionRow({ tx }) {
  const isIncome = tx.type === 'income';
  return (
    <div className="flex items-center gap-3 border-t border-[#EFEAFB] px-2 py-3 first:border-t-0 hover:bg-[#F9F7FF]">
      <span
        className={`flex h-11 w-11 flex-none items-center justify-center rounded-xl ${
          isIncome ? 'bg-teal-soft text-teal' : 'bg-soft text-brand-hover'
        }`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {isIncome ? <path d="M17 7 7 17M17 17H7V7" /> : <path d="M7 17 17 7M7 7h10v10" />}
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold text-ink">{tx.note || tx.categoryName}</span>
        <span className="block truncate text-xs text-muted">
          {tx.categoryName} · {tx.walletName} · {formatDateId(tx.date)}
        </span>
      </span>
      <span className={`whitespace-nowrap text-right text-sm font-semibold tabular-nums ${isIncome ? 'text-teal-text' : 'text-ink'}`}>
        {isIncome ? '+' : '−'}
        {formatRupiah(tx.amount)}
      </span>
    </div>
  );
}

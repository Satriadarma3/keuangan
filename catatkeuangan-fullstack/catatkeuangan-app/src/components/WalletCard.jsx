import { formatRupiah } from '../utils/format';

const ICONS = {
  bank: (
    <path d="M3 10h18M5 10v9h14v-9M12 3 3 10h18z" />
  ),
  ewallet: (
    <>
      <rect x="6" y="2.5" width="12" height="19" rx="3" />
      <path d="M11 18h2" />
    </>
  ),
  cash: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  savings: <path d="M12 3 4 6v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6z" />,
};

export default function WalletCard({ wallet }) {
  const brandTone = wallet.type === 'ewallet' || wallet.type === 'savings';
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-4">
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
          brandTone ? 'bg-teal-soft text-teal' : 'bg-soft text-brand-hover'
        }`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {ICONS[wallet.type] || ICONS.cash}
        </svg>
      </span>
      <span className="text-sm text-muted">{wallet.name}</span>
      <span className="font-display text-lg font-bold text-ink">{formatRupiah(wallet.balance)}</span>
    </div>
  );
}

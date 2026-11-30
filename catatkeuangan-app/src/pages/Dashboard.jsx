import { useState } from 'react';
import { Link } from 'react-router-dom';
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

const pctText = (p) => (p === null || p === undefined ? '—' : `${p > 0 ? '+' : ''}${p}%`);

export default function Dashboard() {
  const month = currentMonth();
  const prevLabel = monthLabelId(shiftMonth(month, -1)).split(' ')[0];
  const firstName = (getStoredUser()?.name || 'Pengguna').split(' ')[0];
  const [quickAddOpen, setQuickAddOpen] = useState(false);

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
    <div className="min-h-screen bg-page">
      <Navbar onOpenQuickAdd={() => setQuickAddOpen(true)} />

      <div className="relative">
        <BackgroundPattern />
        <main className="relative z-10 mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-16 pt-8 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight sm:text-[34px]">Halo, {firstName}</h1>
              <p className="mt-1.5 text-[15px] text-muted">Ringkasan keuanganmu untuk {monthLabelId(month)}.</p>
            </div>
            <div role="group" aria-label="Periode" className="inline-flex gap-1 rounded-2xl bg-soft p-1">
              <button type="button" aria-pressed="false" className="h-10 rounded-xl px-4 text-sm font-medium text-brand-text">
                Minggu ini
              </button>
              <button type="button" aria-pressed="true" className="h-10 rounded-xl bg-white px-4 text-sm font-semibold text-brand-dark shadow-sm">
                Bulan ini
              </button>
              <button type="button" aria-pressed="false" className="h-10 rounded-xl px-4 text-sm font-medium text-brand-text">
                Tahun ini
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {/* Ringkasan */}
          <section aria-label="Ringkasan" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="relative flex min-h-[176px] flex-col gap-3.5 overflow-hidden rounded-[20px] bg-brand p-6 text-white">
              <span aria-hidden="true" className="absolute -right-16 -top-16 h-52 w-52 rounded-full border border-white/25" />
              <span aria-hidden="true" className="absolute -right-5 -top-5 h-32 w-32 rounded-full border border-white/25" />
              <span className="text-sm font-medium text-soft">Total Saldo</span>
              <span className="font-display text-[38px] font-bold leading-tight tracking-tight">{formatRupiah(totalSaldo)}</span>
              <span className="mt-auto self-start rounded-full bg-brand-dark px-3 py-1.5 text-[13px] font-medium">
                Tersisa {formatRupiah(summary.balance)} bulan ini
              </span>
            </div>

            <div className="flex min-h-[176px] flex-col gap-3.5 rounded-[20px] border border-border bg-white p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-soft text-teal">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M17 7 7 17M17 17H7V7" />
                  </svg>
                </span>
                <span className="text-sm font-medium text-muted">Pemasukan</span>
              </div>
              <span className="font-display text-[30px] font-bold leading-tight tracking-tight">{formatRupiah(summary.income)}</span>
              <span className="mt-auto text-[13px] font-semibold text-teal-text">{pctText(summary.incomeChangePct)} dibanding {prevLabel}</span>
            </div>

            <div className="flex min-h-[176px] flex-col gap-3.5 rounded-[20px] border border-border bg-white p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-soft text-brand">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M7 17 17 7M7 7h10v10" />
                  </svg>
                </span>
                <span className="text-sm font-medium text-muted">Pengeluaran</span>
              </div>
              <span className="font-display text-[30px] font-bold leading-tight tracking-tight">{formatRupiah(summary.expense)}</span>
              <span className="mt-auto text-[13px] font-semibold text-brand-dark">{pctText(summary.expenseChangePct)} dibanding {prevLabel}</span>
            </div>
          </section>

          {/* Anggaran + Transaksi */}
          <section className="flex flex-wrap items-stretch gap-4">
            <div className="flex min-w-0 flex-[2] basis-[560px] flex-col gap-4 rounded-[20px] border border-border bg-white p-5">
              <div className="flex items-center justify-between gap-3 px-1 pb-1">
                <h2 className="font-display text-xl font-semibold">Anggaran</h2>
                <Link to="/anggaran" className="text-sm font-semibold text-brand-hover">
                  Kelola
                </Link>
              </div>
              {budgets.length === 0 && <p className="px-1 text-sm text-muted">Belum ada anggaran bulan ini.</p>}
              {budgets.map((b) => {
                const pct = b.amount ? Math.round((b.spent / b.amount) * 100) : 0;
                const near = pct >= 90;
                return (
                  <div key={b.id} className="flex flex-col gap-1.5 px-1">
                    <div className="flex justify-between gap-2 text-sm">
                      <span className="font-semibold">{b.categoryName}</span>
                      <span className="text-muted">
                        {formatRupiah(b.spent)} / {formatRupiah(b.amount)}
                      </span>
                    </div>
                    <ProgressBar value={pct} label={b.categoryName} color={near ? 'bg-brand-dark' : 'bg-brand'} />
                    <span className={`text-xs ${near ? 'font-semibold text-brand-dark' : 'text-muted'}`}>
                      {near ? `Hampir habis · ${pct}%` : `${pct}%`}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="min-w-0 flex-[2] basis-[560px] rounded-[20px] border border-border bg-white p-2">
              <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                <h2 className="font-display text-xl font-semibold">Transaksi Terbaru</h2>
                <Link to="/transaksi" className="text-sm font-semibold text-brand-hover">
                  Lihat semua
                </Link>
              </div>
              <div className="px-1">
                {transactions.length === 0 && (
                  <p className="py-6 text-center text-sm text-muted">{txQ.loading ? 'Memuat…' : 'Belum ada transaksi.'}</p>
                )}
                {transactions.map((tx) => (
                  <TransactionRow key={tx.id} tx={tx} />
                ))}
              </div>
            </div>
          </section>

          {/* Dompet */}
          <section className="flex flex-col gap-4 rounded-[20px] border border-border bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">Dompet</h2>
              <Link to="/dompet" className="text-sm font-semibold text-brand-hover">
                Kelola
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {wallets.map((w) => (
                <div key={w.id} className="flex items-center gap-3 rounded-2xl border border-[#EFEAFB] bg-page p-3">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-semibold">{w.name}</span>
                  </span>
                  <span className="whitespace-nowrap text-sm font-semibold tabular-nums">{formatRupiah(w.balance)}</span>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>

      {quickAddOpen && <QuickAddModal onClose={() => setQuickAddOpen(false)} />}
    </div>
  );
}

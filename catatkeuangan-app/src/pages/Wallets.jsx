import { useState } from 'react';
import Navbar from '../components/Navbar';
import BackgroundPattern from '../components/BackgroundPattern';
import WalletCard from '../components/WalletCard';
import QuickAddModal from '../components/QuickAddModal';
import { currentMonth, formatRupiah, monthLabelId } from '../utils/format';
import { useApi } from '../hooks/useApi';
import { getWallets } from '../api/wallets';
import { getMonthlyHistory } from '../api/summary';

export default function Wallets() {
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const walletsQ = useApi(() => getWallets(), []);
  const historyQ = useApi(() => getMonthlyHistory(6), []);
  const wallets = walletsQ.data || [];
  const history = historyQ.data || []; // urut lama -> baru
  const error = walletsQ.error || historyQ.error;

  const totalSaldo = wallets.reduce((s, w) => s + w.balance, 0);
  const current = history[history.length - 1] || { month: currentMonth(), income: 0, expense: 0 };
  const sisaBulanIni = current.income - current.expense;
  const maxRemaining = Math.max(1, ...history.map((h) => h.income - h.expense));

  return (
    <div className="min-h-screen bg-page">
      <Navbar onOpenQuickAdd={() => setQuickAddOpen(true)} />
      <div className="relative">
        <BackgroundPattern />
        <main className="relative z-10 mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-16 pt-8 sm:px-6">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-[34px]">Dompet</h1>
            <p className="mt-1.5 text-[15px] text-muted">
              Sisa uang tiap bulan adalah pemasukan dikurangi pengeluaran bulan yang sama.
            </p>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {/* Sisa bulan ini */}
          <section aria-label={`Sisa uang ${monthLabelId(current.month)}`} className="rounded-3xl border border-border bg-white p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold">Sisa Uang {monthLabelId(current.month)}</h2>
              <span className="rounded-full bg-soft px-3 py-1.5 text-xs font-bold text-brand-text">Bulan ini</span>
            </div>
            <div className="mt-5 flex flex-wrap items-stretch gap-4">
              <div className="min-w-0 flex-1 basis-[220px] rounded-2xl bg-teal-soft p-5">
                <span className="block text-sm font-medium text-teal-dark">Total Pemasukan</span>
                <span className="mt-1 block font-display text-[28px] font-bold leading-tight tracking-tight text-teal-dark">
                  {formatRupiah(current.income)}
                </span>
              </div>
              <span aria-hidden="true" className="hidden self-center font-display text-3xl font-semibold text-muted sm:block">
                −
              </span>
              <div className="min-w-0 flex-1 basis-[220px] rounded-2xl bg-soft p-5">
                <span className="block text-sm font-medium text-brand-text">Total Pengeluaran (Transaksi)</span>
                <span className="mt-1 block font-display text-[28px] font-bold leading-tight tracking-tight text-brand-text">
                  {formatRupiah(current.expense)}
                </span>
              </div>
              <span aria-hidden="true" className="hidden self-center font-display text-3xl font-semibold text-muted sm:block">
                =
              </span>
              <div className="relative min-w-0 flex-1 basis-[240px] overflow-hidden rounded-2xl bg-brand p-5 text-white">
                <span aria-hidden="true" className="absolute -right-12 -top-12 h-36 w-36 rounded-full border border-white/25" />
                <span className="block text-sm font-medium text-soft">Sisa Uang</span>
                <span className="mt-1 block font-display text-[32px] font-bold leading-tight tracking-tight">{formatRupiah(sisaBulanIni)}</span>
              </div>
            </div>
          </section>

          {/* Saldo per dompet */}
          <section aria-label="Daftar dompet" className="flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold">Saldo per Dompet</h2>
              <span className="text-sm text-muted2">
                Total saldo <strong className="text-ink">{formatRupiah(totalSaldo)}</strong>
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {wallets.map((w) => (
                <WalletCard key={w.id} wallet={w} />
              ))}
            </div>
          </section>

          {/* Riwayat */}
          <section className="rounded-[20px] border border-border bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 px-6 pt-5.5 pb-3.5">
              <h2 className="font-display text-xl font-semibold">Riwayat Sisa Uang per Bulan</h2>
              <span className="text-[13px] text-muted">Sisa = pemasukan − pengeluaran</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F4F1FE] text-left text-[12px] font-semibold uppercase tracking-wide text-muted2">
                    <th className="px-6 py-3.5">Bulan</th>
                    <th className="px-3 py-3.5 text-right">Pemasukan</th>
                    <th className="px-3 py-3.5 text-right">Pengeluaran</th>
                    <th className="px-6 py-3.5">Sisa Uang</th>
                  </tr>
                </thead>
                <tbody>
                  {[...history].reverse().map((h) => {
                    const remaining = h.income - h.expense;
                    const pct = (remaining / maxRemaining) * 100;
                    const isCurrent = h.month === current.month;
                    return (
                      <tr key={h.month} className="border-t border-[#EFEAFB]">
                        <td className={`px-6 py-4 ${isCurrent ? 'font-bold' : 'font-semibold'}`}>{monthLabelId(h.month)}</td>
                        <td className="px-3 py-4 text-right font-semibold tabular-nums text-teal-text">{formatRupiah(h.income)}</td>
                        <td className="px-3 py-4 text-right tabular-nums">{formatRupiah(h.expense)}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-2.5 min-w-[80px] flex-1 overflow-hidden rounded-full bg-soft">
                              <div
                                className={`h-full rounded-full ${isCurrent ? 'bg-brand' : 'bg-[#A78BFA]'}`}
                                style={{ width: `${Math.max(0, pct)}%` }}
                              />
                            </div>
                            <span className={`w-[104px] text-right tabular-nums ${isCurrent ? 'font-bold' : 'font-semibold'}`}>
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
  );
}

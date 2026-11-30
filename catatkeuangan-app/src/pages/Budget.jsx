import { useState } from 'react';
import Navbar from '../components/Navbar';
import BackgroundPattern from '../components/BackgroundPattern';
import ProgressBar from '../components/ProgressBar';
import QuickAddModal from '../components/QuickAddModal';
import { currentMonth, formatDateId, formatRupiah, monthLabelId } from '../utils/format';
import { useApi } from '../hooks/useApi';
import { getBudgets, getIncomeSources } from '../api/budgets';

const pctOf = (a, b) => (b ? Math.round((a / b) * 100) : 0);

const SLICE_COLORS = ['#4C1D95', '#7C3AED', '#A78BFA', '#DDD3FA', '#9BDCEA', '#0891B2'];

export default function Budget() {
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const month = currentMonth();
  const budgetsQ = useApi(() => getBudgets(month), [month]);
  const incomeQ = useApi(() => getIncomeSources(month), [month]);
  const budgets = budgetsQ.data || [];
  const incomeSources = incomeQ.data || [];
  const error = budgetsQ.error || incomeQ.error;

  const totalIncome = incomeSources.reduce((s, i) => s + i.amount, 0);
  const totalAllocated = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const tabungan = budgets.find((b) => b.categoryName === 'Tabungan')?.amount || 0;

  return (
    <div className="min-h-screen bg-page">
      <Navbar onOpenQuickAdd={() => setQuickAddOpen(true)} />
      <div className="relative">
        <BackgroundPattern />
        <main className="relative z-10 mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-16 pt-8 sm:px-6">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-[34px]">Anggaran</h1>
            <p className="mt-1.5 text-[15px] text-muted">
              Detail pemasukan yang kamu terima dan ke mana uangnya dibagi, {monthLabelId(month)}.
            </p>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <section aria-label="Ringkasan anggaran" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="relative overflow-hidden rounded-[20px] bg-brand p-5.5 text-white">
              <span aria-hidden="true" className="absolute -right-16 -top-16 h-44 w-44 rounded-full border border-white/25" />
              <span className="block text-sm font-medium text-soft">Pemasukan Diterima</span>
              <span className="mt-1 block font-display text-[34px] font-bold leading-tight tracking-tight">{formatRupiah(totalIncome)}</span>
              <span className="mt-1 block text-[13px] text-soft">Dari {incomeSources.length} sumber pemasukan</span>
            </div>
            <div className="rounded-[20px] border border-border bg-white p-5.5">
              <span className="block text-sm font-medium text-muted">Anggaran Pengeluaran</span>
              <span className="mt-1 block font-display text-[30px] font-bold leading-tight tracking-tight">{formatRupiah(totalAllocated)}</span>
              <span className="mt-1 block text-[13px] font-semibold text-brand-dark">
                Terpakai {formatRupiah(totalSpent)} ({pctOf(totalSpent, totalAllocated)}%)
              </span>
            </div>
            <div className="rounded-[20px] border border-border bg-white p-5.5">
              <span className="block text-sm font-medium text-muted">Disisihkan untuk Tabungan</span>
              <span className="mt-1 block font-display text-[30px] font-bold leading-tight tracking-tight text-teal-text">
                {formatRupiah(tabungan)}
              </span>
              <span className="mt-1 block text-[13px] text-muted">
                {pctOf(tabungan, totalIncome)}% dari total pemasukan
              </span>
            </div>
          </section>

          <section className="flex flex-wrap items-stretch gap-4">
            {/* Sumber pemasukan */}
            <div className="min-w-0 flex-1 basis-[360px] rounded-[20px] border border-border bg-white p-5">
              <h2 className="font-display text-xl font-semibold">Sumber Pemasukan</h2>
              <div className="mt-4 flex flex-col gap-4">
                {incomeSources.length === 0 && (
                  <p className="text-sm text-muted">{incomeQ.loading ? 'Memuat…' : 'Belum ada pemasukan bulan ini.'}</p>
                )}
                {incomeSources.map((src) => {
                  const pct = totalIncome ? (src.amount / totalIncome) * 100 : 0;
                  return (
                    <div key={src.id} className="flex flex-col gap-2">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-teal-soft text-teal">
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M17 7 7 17M17 17H7V7" />
                          </svg>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold">{src.label}</span>
                          <span className="block truncate text-[13px] text-muted">
                            {formatDateId(src.date)} · {src.walletName}
                          </span>
                        </span>
                        <span className="whitespace-nowrap text-[15px] font-bold text-teal-text">+{formatRupiah(src.amount)}</span>
                      </div>
                      <ProgressBar value={pct} label={`${src.label}, ${Math.round(pct)}%`} color="bg-teal" trackColor="bg-teal-soft" />
                      <span className="text-xs text-muted">{Math.round(pct)}% dari total pemasukan</span>
                    </div>
                  );
                })}
                <div className="mt-1 flex justify-between border-t border-[#EFEAFB] pt-4 text-[15px] font-bold">
                  <span>Total diterima</span>
                  <span>{formatRupiah(totalIncome)}</span>
                </div>
              </div>
            </div>

            {/* Pembagian pemasukan */}
            <div className="min-w-0 flex-[2] basis-[560px] rounded-[20px] border border-border bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold">Pembagian Pemasukan</h2>
                <span className="text-[13px] text-muted">
                  {formatRupiah(totalIncome)} dibagi ke {budgets.length} pos
                </span>
              </div>

              <div
                role="img"
                aria-label="Diagram pembagian pemasukan per kategori anggaran"
                className="mt-4 flex h-4.5 h-[18px] gap-[3px] overflow-hidden rounded-full"
              >
                {budgets.map((b, i) => (
                  <span
                    key={b.id}
                    style={{ width: `${totalAllocated ? (b.amount / totalAllocated) * 100 : 0}%`, background: SLICE_COLORS[i % SLICE_COLORS.length] }}
                  />
                ))}
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-sm">
                  <thead>
                    <tr className="text-left text-[12px] font-semibold uppercase tracking-wide text-muted2">
                      <th className="px-2 py-2.5">Pos</th>
                      <th className="px-2 py-2.5 text-right">Dialokasikan</th>
                      <th className="px-2 py-2.5 text-right">Terpakai</th>
                      <th className="px-2 py-2.5 text-right">Sisa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {budgets.map((b, i) => (
                      <tr key={b.id} className="border-t border-[#EFEAFB]">
                        <td className="px-2 py-3 font-semibold">
                          <span className="inline-flex items-center gap-2.5">
                            <span className="h-3 w-3 rounded" style={{ background: SLICE_COLORS[i % SLICE_COLORS.length] }} />
                            {b.categoryName}
                          </span>
                        </td>
                        <td className="px-2 py-3 text-right tabular-nums">
                          {formatRupiah(b.amount)}{' '}
                          <span className="text-muted">· {pctOf(b.amount, totalAllocated)}%</span>
                        </td>
                        <td className="px-2 py-3 text-right tabular-nums">
                          {b.categoryName === 'Tabungan' ? <span className="text-muted">Disisihkan</span> : formatRupiah(b.spent)}
                        </td>
                        <td className="px-2 py-3 text-right font-semibold tabular-nums">
                          {b.categoryName === 'Tabungan' ? <span className="text-muted">—</span> : formatRupiah(b.amount - b.spent)}
                        </td>
                      </tr>
                    ))}
                    <tr className="border-t-2 border-border font-bold">
                      <td className="px-2 py-3.5">Total</td>
                      <td className="px-2 py-3.5 text-right tabular-nums">{formatRupiah(totalAllocated)}</td>
                      <td className="px-2 py-3.5 text-right tabular-nums">{formatRupiah(totalSpent)}</td>
                      <td className="px-2 py-3.5 text-right tabular-nums">{formatRupiah(totalAllocated - totalSpent)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>
      </div>
      {quickAddOpen && <QuickAddModal onClose={() => setQuickAddOpen(false)} />}
    </div>
  );
}

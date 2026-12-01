import { useState } from 'react';
import Navbar from '../components/Navbar';
import BackgroundPattern from '../components/BackgroundPattern';
import ProgressBar from '../components/ProgressBar';
import QuickAddModal from '../components/QuickAddModal';
import { currentMonth, formatDateId, formatRupiah, monthLabelId } from '../utils/format';
import { useApi } from '../hooks/useApi';
import { getBudgets, getIncomeSources, updateBudget } from '../api/budgets';

const pctOf = (a, b) => (b ? Math.round((a / b) * 100) : 0);

const SLICE_COLORS = ['#4C1D95', '#7C3AED', '#A78BFA', '#DDD3FA', '#9BDCEA', '#0891B2'];

export default function Budget() {
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [month, setMonth] = useState(currentMonth);
  const [refreshKey, setRefreshKey] = useState(0);

  // Mode edit pembagian anggaran: { [budgetId]: string }
  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  // Edit satu baris langsung
  const [singleEditId, setSingleEditId] = useState(null);
  const [singleDraft, setSingleDraft] = useState('');

  const budgetsQ = useApi(() => getBudgets(month), [month, refreshKey]);
  const incomeQ = useApi(() => getIncomeSources(month), [month, refreshKey]);
  const budgets = budgetsQ.data || [];
  const incomeSources = incomeQ.data || [];
  const error = budgetsQ.error || incomeQ.error || saveError;

  const totalIncome = incomeSources.reduce((s, i) => s + i.amount, 0);
  const totalAllocated = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const tabungan = budgets.find((b) => b.categoryName === 'Tabungan')?.amount || 0;
  const expenseAllocated = totalAllocated - tabungan;

  // Total draft saat mode edit semua
  const draftTotal = editing
    ? budgets.reduce((s, b) => s + (Number(drafts[b.id]) || 0), 0)
    : totalAllocated;

  function startBulkEdit() {
    const initial = {};
    for (const b of budgets) {
      initial[b.id] = String(Math.round(b.amount));
    }
    setDrafts(initial);
    setSingleEditId(null);
    setSaveError('');
    setSaveSuccess('');
    setEditing(true);
  }

  function cancelBulkEdit() {
    setEditing(false);
    setDrafts({});
    setSaveError('');
  }

  async function saveBulkEdit(e) {
    e.preventDefault();
    setSaveError('');
    setSaveSuccess('');

    const changed = budgets.filter((b) => {
      const val = Number(drafts[b.id]);
      return val !== b.amount;
    });

    for (const b of budgets) {
      const val = Number(drafts[b.id]);
      if (!val || val <= 0) {
        setSaveError(`Anggaran "${b.categoryName}" harus lebih besar dari 0.`);
        return;
      }
    }

    if (changed.length === 0) {
      setEditing(false);
      return;
    }

    setSaving(true);
    try {
      await Promise.all(changed.map((b) => updateBudget(b.id, Number(drafts[b.id]))));
      setEditing(false);
      setRefreshKey((k) => k + 1);
      setSaveSuccess('Pembagian anggaran berhasil disimpan.');
    } catch (err) {
      setSaveError(err.message || 'Gagal menyimpan pembagian anggaran.');
    } finally {
      setSaving(false);
    }
  }

  function startSingleEdit(b) {
    setSingleEditId(b.id);
    setSingleDraft(String(Math.round(b.amount)));
    setSaveError('');
    setSaveSuccess('');
  }

  async function saveSingleEdit(b) {
    const val = Number(singleDraft);
    if (!val || val <= 0) {
      setSaveError(`Anggaran "${b.categoryName}" harus lebih besar dari 0.`);
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      await updateBudget(b.id, val);
      setSingleEditId(null);
      setRefreshKey((k) => k + 1);
      setSaveSuccess(`Anggaran "${b.categoryName}" diperbarui.`);
    } catch (err) {
      setSaveError(err.message || 'Gagal memperbarui anggaran.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-page">
      <Navbar onOpenQuickAdd={() => setQuickAddOpen(true)} />
      <div className="relative">
        <BackgroundPattern />
        <main className="relative z-10 mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-16 pt-8 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight sm:text-[34px]">Anggaran</h1>
              <p className="mt-1.5 text-[15px] text-muted">
                Detail pemasukan yang kamu terima dan ke mana uangnya dibagi, {monthLabelId(month)}.
              </p>
            </div>
            <div>
              <input
                type="month"
                aria-label="Pilih bulan anggaran"
                value={month}
                onChange={(e) => {
                  if (e.target.value) {
                    setMonth(e.target.value);
                    setEditing(false);
                    setSingleEditId(null);
                    setSaveSuccess('');
                    setSaveError('');
                  }
                }}
                className="h-11 rounded-xl border border-inputBorder bg-white px-3.5 text-sm font-medium text-ink"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
          {saveSuccess && (
            <p role="status" className="rounded-xl bg-teal-soft px-4 py-3 text-sm font-medium text-teal-dark">
              {saveSuccess}
            </p>
          )}

          {/* 3 Kartu Ringkasan */}
          <section aria-label="Ringkasan anggaran" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="relative flex flex-col justify-between gap-2 overflow-hidden rounded-[20px] bg-brand p-6 text-white">
              <span aria-hidden="true" className="absolute -right-16 -top-16 h-44 w-44 rounded-full border border-white/25" />
              <span className="relative text-sm font-medium text-soft">Pemasukan Diterima</span>
              <span className="relative font-display text-[32px] font-bold leading-tight tracking-tight">{formatRupiah(totalIncome)}</span>
              <span className="relative text-[13px] text-soft">Dari {incomeSources.length} sumber pemasukan</span>
            </div>

            <div className="flex flex-col justify-between gap-2 rounded-[20px] border border-border bg-white p-6">
              <span className="text-sm font-medium text-muted">Anggaran Pengeluaran</span>
              <span className="font-display text-[30px] font-bold leading-tight tracking-tight">{formatRupiah(expenseAllocated)}</span>
              <span className="text-[13px] font-semibold text-brand-dark">
                Terpakai {formatRupiah(totalSpent)} ({pctOf(totalSpent, expenseAllocated)}%)
              </span>
            </div>

            <div className="flex flex-col justify-between gap-2 rounded-[20px] border border-border bg-white p-6">
              <span className="text-sm font-medium text-muted">Disisihkan untuk Tabungan</span>
              <span className="font-display text-[30px] font-bold leading-tight tracking-tight text-teal-text">
                {formatRupiah(tabungan)}
              </span>
              <span className="text-[13px] text-muted">
                {pctOf(tabungan, totalIncome)}% dari total pemasukan
              </span>
            </div>
          </section>

          <section className="flex flex-wrap items-stretch gap-4">
            {/* Sumber pemasukan */}
            <div className="min-w-0 flex-1 basis-[360px] rounded-[20px] border border-border bg-white p-6">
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
            <form onSubmit={saveBulkEdit} className="min-w-0 flex-[2] basis-[560px] rounded-[20px] border border-border bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold">Pembagian Pemasukan</h2>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {formatRupiah(totalIncome)} diterima · {formatRupiah(draftTotal)} dialokasikan ke {budgets.length} pos
                  </p>
                </div>
                {budgets.length > 0 && (
                  editing ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={cancelBulkEdit}
                        disabled={saving}
                        className="h-10 rounded-xl border border-inputBorder bg-white px-4 text-sm font-semibold text-brand-text hover:bg-page disabled:opacity-60"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="h-10 rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
                      >
                        {saving ? 'Menyimpan…' : 'Simpan Semua'}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={startBulkEdit}
                      className="h-10 rounded-xl bg-soft px-4 text-sm font-semibold text-brand-dark hover:bg-border"
                    >
                      Atur Pembagian
                    </button>
                  )
                )}
              </div>

              {totalIncome > 0 && (
                <div className="mt-3 flex items-center justify-between rounded-xl bg-page px-3.5 py-2 text-xs">
                  <span className="text-muted">Selisih terhadap pemasukan bulan ini:</span>
                  <span className={`font-semibold tabular-nums ${totalIncome - draftTotal < 0 ? 'text-red-600' : 'text-teal-text'}`}>
                    {totalIncome - draftTotal >= 0
                      ? `Belum dialokasikan ${formatRupiah(totalIncome - draftTotal)}`
                      : `Melebihi pemasukan ${formatRupiah(draftTotal - totalIncome)}`}
                  </span>
                </div>
              )}

              <div
                role="img"
                aria-label="Diagram pembagian pemasukan per kategori anggaran"
                className="mt-4 flex h-[18px] gap-[3px] overflow-hidden rounded-full"
              >
                {budgets.map((b, i) => {
                  const val = editing ? (Number(drafts[b.id]) || 0) : b.amount;
                  return (
                    <span
                      key={b.id}
                      style={{ width: `${draftTotal ? (val / draftTotal) * 100 : 0}%`, background: SLICE_COLORS[i % SLICE_COLORS.length] }}
                    />
                  );
                })}
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-sm">
                  <thead>
                    <tr className="text-left text-[12px] font-semibold uppercase tracking-wide text-muted2">
                      <th className="px-2 py-2.5">Pos</th>
                      <th className="px-2 py-2.5 text-right">Dialokasikan</th>
                      <th className="px-2 py-2.5 text-right">Terpakai</th>
                      <th className="px-2 py-2.5 text-right">Sisa</th>
                      {!editing && <th className="px-2 py-2.5 text-right">Aksi</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {budgets.map((b, i) => {
                      const isSingle = !editing && singleEditId === b.id;
                      const currentAmount = editing ? (Number(drafts[b.id]) || 0) : b.amount;

                      return (
                        <tr key={b.id} className="border-t border-[#EFEAFB]">
                          <td className="px-2 py-3 font-semibold">
                            <span className="inline-flex items-center gap-2.5">
                              <span className="h-3 w-3 rounded" style={{ background: SLICE_COLORS[i % SLICE_COLORS.length] }} />
                              {b.categoryName}
                            </span>
                          </td>
                          <td className="px-2 py-3 text-right tabular-nums">
                            {editing ? (
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <span className="text-xs text-muted">Rp</span>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  aria-label={`Anggaran ${b.categoryName}`}
                                  value={drafts[b.id] ?? ''}
                                  onChange={(e) =>
                                    setDrafts((prev) => ({
                                      ...prev,
                                      [b.id]: e.target.value.replace(/[^0-9]/g, ''),
                                    }))
                                  }
                                  className="h-9 w-32 rounded-lg border border-inputBorder bg-page px-2.5 text-right text-sm font-semibold tabular-nums focus:border-brand focus:outline-none"
                                />
                              </div>
                            ) : isSingle ? (
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <span className="text-xs text-muted">Rp</span>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  aria-label={`Ubah anggaran ${b.categoryName}`}
                                  value={singleDraft}
                                  onChange={(e) => setSingleDraft(e.target.value.replace(/[^0-9]/g, ''))}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      saveSingleEdit(b);
                                    } else if (e.key === 'Escape') {
                                      setSingleEditId(null);
                                    }
                                  }}
                                  autoFocus
                                  className="h-9 w-32 rounded-lg border border-brand bg-page px-2.5 text-right text-sm font-semibold tabular-nums focus:outline-none"
                                />
                              </div>
                            ) : (
                              <>
                                {formatRupiah(b.amount)}{' '}
                                <span className="text-muted">· {pctOf(b.amount, totalAllocated)}%</span>
                              </>
                            )}
                          </td>
                          <td className="px-2 py-3 text-right tabular-nums">
                            {b.categoryName === 'Tabungan' ? <span className="text-muted">Disisihkan</span> : formatRupiah(b.spent)}
                          </td>
                          <td className="px-2 py-3 text-right font-semibold tabular-nums">
                            {b.categoryName === 'Tabungan' ? <span className="text-muted">—</span> : formatRupiah(currentAmount - b.spent)}
                          </td>
                          {!editing && (
                            <td className="px-2 py-3 text-right">
                              {isSingle ? (
                                <div className="inline-flex gap-1.5">
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => saveSingleEdit(b)}
                                    className="rounded-lg bg-brand px-2.5 py-1 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
                                  >
                                    Simpan
                                  </button>
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => setSingleEditId(null)}
                                    className="rounded-lg border border-inputBorder px-2.5 py-1 text-xs font-medium text-muted2 hover:bg-page"
                                  >
                                    Batal
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => startSingleEdit(b)}
                                  className="rounded-lg px-2.5 py-1 text-xs font-semibold text-brand-hover hover:bg-soft"
                                >
                                  Ubah
                                </button>
                              )}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                    <tr className="border-t-2 border-border font-bold">
                      <td className="px-2 py-3.5">Total</td>
                      <td className="px-2 py-3.5 text-right tabular-nums">{formatRupiah(draftTotal)}</td>
                      <td className="px-2 py-3.5 text-right tabular-nums">{formatRupiah(totalSpent)}</td>
                      <td className="px-2 py-3.5 text-right tabular-nums">{formatRupiah(draftTotal - totalSpent)}</td>
                      {!editing && <td />}
                    </tr>
                  </tbody>
                </table>
              </div>
            </form>
          </section>
        </main>
      </div>
      {quickAddOpen && <QuickAddModal onClose={() => setQuickAddOpen(false)} />}
    </div>
  );
}

import { useState } from 'react';
import RequireAuth from '../components/RequireAuth';
import Navbar from '../components/Navbar';
import BackgroundPattern from '../components/BackgroundPattern';
import ProgressBar from '../components/ProgressBar';
import QuickAddModal from '../components/QuickAddModal';
import { currentMonth, formatDateId, formatRupiah, monthLabelId } from '../utils/format';
import { useApi } from '../hooks/useApi';
import { getBudgets, getIncomeSources, updateBudget } from '../api/budgets';
import layout from '../styles/Layout.module.css';
import styles from '../styles/Budget.module.css';

const pctOf = (a, b) => (b ? Math.round((a / b) * 100) : 0);

const SLICE_COLORS = ['#4C1D95', '#7C3AED', '#A78BFA', '#DDD3FA', '#9BDCEA', '#0891B2'];

export default function BudgetPage() {
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [month, setMonth] = useState(currentMonth);
  const [refreshKey, setRefreshKey] = useState(0);

  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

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

    const changed = budgets.filter((b) => Number(drafts[b.id]) !== b.amount);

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
    <RequireAuth>
      <div className={layout.shell}>
        <Navbar onOpenQuickAdd={() => setQuickAddOpen(true)} />
        <div className={layout.contentWrap}>
          <BackgroundPattern />
          <main className={layout.main}>
            <div className={layout.pageHeader}>
              <div>
                <h1 className={layout.pageTitle}>Anggaran</h1>
                <p className={layout.pageSubtitle}>
                  Detail pemasukan yang kamu terima dan ke mana uangnya dibagi, {monthLabelId(month)}.
                </p>
              </div>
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
                className={styles.monthInput}
              />
            </div>

            {error && (
              <p role="alert" className={layout.alertError}>
                {error}
              </p>
            )}
            {saveSuccess && (
              <p role="status" className={layout.alertSuccess}>
                {saveSuccess}
              </p>
            )}

            <section aria-label="Ringkasan anggaran" className={styles.summaryGrid}>
              <div className={styles.cardBrand}>
                <span aria-hidden="true" className={styles.cardRing} />
                <span className={styles.cardLabelSoft}>Pemasukan Diterima</span>
                <span className={styles.cardValueHero}>{formatRupiah(totalIncome)}</span>
                <span className={styles.cardSubSoft}>Dari {incomeSources.length} sumber pemasukan</span>
              </div>

              <div className={styles.cardWhite}>
                <span className={styles.cardLabelMuted}>Anggaran Pengeluaran</span>
                <span className={styles.cardValue}>{formatRupiah(expenseAllocated)}</span>
                <span className={styles.cardSubBrand}>
                  Terpakai {formatRupiah(totalSpent)} ({pctOf(totalSpent, expenseAllocated)}%)
                </span>
              </div>

              <div className={styles.cardWhite}>
                <span className={styles.cardLabelMuted}>Disisihkan untuk Tabungan</span>
                <span className={`${styles.cardValue} ${styles.cardValueTeal}`}>{formatRupiah(tabungan)}</span>
                <span className={styles.cardSubMuted}>
                  {pctOf(tabungan, totalIncome)}% dari total pemasukan
                </span>
              </div>
            </section>

            <section className={styles.contentGrid}>
              <div className={styles.incomeCard}>
                <h2 className={styles.sectionTitle}>Sumber Pemasukan</h2>
                <div className={styles.sourceList}>
                  {incomeSources.length === 0 && (
                    <p className={styles.muted}>{incomeQ.loading ? 'Memuat…' : 'Belum ada pemasukan bulan ini.'}</p>
                  )}
                  {incomeSources.map((src) => {
                    const pct = totalIncome ? (src.amount / totalIncome) * 100 : 0;
                    return (
                      <div key={src.id} className={styles.sourceItem}>
                        <div className={styles.sourceRow}>
                          <span className={styles.sourceIcon}>
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M17 7 7 17M17 17H7V7" />
                            </svg>
                          </span>
                          <span className={styles.sourceInfo}>
                            <span className={styles.sourceLabel}>{src.label}</span>
                            <span className={styles.sourceMeta}>
                              {formatDateId(src.date)} · {src.walletName}
                            </span>
                          </span>
                          <span className={styles.sourceAmount}>+{formatRupiah(src.amount)}</span>
                        </div>
                        <ProgressBar value={pct} label={`${src.label}, ${Math.round(pct)}%`} tone="teal" trackTone="teal-soft" />
                        <span className={styles.sourcePct}>{Math.round(pct)}% dari total pemasukan</span>
                      </div>
                    );
                  })}
                  <div className={styles.sourceTotal}>
                    <span>Total diterima</span>
                    <span>{formatRupiah(totalIncome)}</span>
                  </div>
                </div>
              </div>

              <form onSubmit={saveBulkEdit} className={styles.allocCard}>
                <div className={styles.allocHeader}>
                  <div>
                    <h2 className={styles.sectionTitle}>Pembagian Pemasukan</h2>
                    <p className={styles.allocSub}>
                      {formatRupiah(totalIncome)} diterima · {formatRupiah(draftTotal)} dialokasikan ke {budgets.length} pos
                    </p>
                  </div>
                  {budgets.length > 0 && (
                    editing ? (
                      <div className={styles.btnGroup}>
                        <button type="button" onClick={cancelBulkEdit} disabled={saving} className={styles.btnOutline}>
                          Batal
                        </button>
                        <button type="submit" disabled={saving} className={styles.btnPrimary}>
                          {saving ? 'Menyimpan…' : 'Simpan Semua'}
                        </button>
                      </div>
                    ) : (
                      <button type="button" onClick={startBulkEdit} className={styles.btnSoft}>
                        Atur Pembagian
                      </button>
                    )
                  )}
                </div>

                {totalIncome > 0 && (
                  <div className={styles.diffBanner}>
                    <span className={styles.muted}>Selisih terhadap pemasukan bulan ini:</span>
                    <span className={totalIncome - draftTotal < 0 ? styles.diffWarn : styles.diffOk}>
                      {totalIncome - draftTotal >= 0
                        ? `Belum dialokasikan ${formatRupiah(totalIncome - draftTotal)}`
                        : `Melebihi pemasukan ${formatRupiah(draftTotal - totalIncome)}`}
                    </span>
                  </div>
                )}

                <div
                  role="img"
                  aria-label="Diagram pembagian pemasukan per kategori anggaran"
                  className={styles.stackedBar}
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

                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th className={styles.th}>Pos</th>
                        <th className={`${styles.th} ${styles.thRight}`}>Dialokasikan</th>
                        <th className={`${styles.th} ${styles.thRight}`}>Terpakai</th>
                        <th className={`${styles.th} ${styles.thRight}`}>Sisa</th>
                        {!editing && <th className={`${styles.th} ${styles.thRight}`}>Aksi</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {budgets.map((b, i) => {
                        const isSingle = !editing && singleEditId === b.id;
                        const currentAmount = editing ? (Number(drafts[b.id]) || 0) : b.amount;

                        return (
                          <tr key={b.id} className={styles.tr}>
                            <td className={`${styles.td} ${styles.tdName}`}>
                              <span className={styles.catBadge}>
                                <span className={styles.swatch} style={{ background: SLICE_COLORS[i % SLICE_COLORS.length] }} />
                                {b.categoryName}
                              </span>
                            </td>
                            <td className={`${styles.td} ${styles.tdRight}`}>
                              {editing ? (
                                <div className={styles.inlineInputWrap}>
                                  <span className={styles.inlineRp}>Rp</span>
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
                                    className={styles.inlineInput}
                                  />
                                </div>
                              ) : isSingle ? (
                                <div className={styles.inlineInputWrap}>
                                  <span className={styles.inlineRp}>Rp</span>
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
                                    className={styles.inlineInput}
                                  />
                                </div>
                              ) : (
                                <>
                                  {formatRupiah(b.amount)}{' '}
                                  <span className={styles.muted}>· {pctOf(b.amount, totalAllocated)}%</span>
                                </>
                              )}
                            </td>
                            <td className={`${styles.td} ${styles.tdRight}`}>
                              {b.categoryName === 'Tabungan' ? <span className={styles.muted}>Disisihkan</span> : formatRupiah(b.spent)}
                            </td>
                            <td className={`${styles.td} ${styles.tdRight} ${styles.tdBold}`}>
                              {b.categoryName === 'Tabungan' ? <span className={styles.muted}>—</span> : formatRupiah(currentAmount - b.spent)}
                            </td>
                            {!editing && (
                              <td className={`${styles.td} ${styles.tdRight}`}>
                                {isSingle ? (
                                  <div className={styles.actionBtns}>
                                    <button type="button" disabled={saving} onClick={() => saveSingleEdit(b)} className={styles.btnSaveSm}>
                                      Simpan
                                    </button>
                                    <button type="button" disabled={saving} onClick={() => setSingleEditId(null)} className={styles.btnCancelSm}>
                                      Batal
                                    </button>
                                  </div>
                                ) : (
                                  <button type="button" onClick={() => startSingleEdit(b)} className={styles.btnEditSm}>
                                    Ubah
                                  </button>
                                )}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                      <tr className={styles.trTotal}>
                        <td className={styles.td}>Total</td>
                        <td className={`${styles.td} ${styles.tdRight}`}>{formatRupiah(draftTotal)}</td>
                        <td className={`${styles.td} ${styles.tdRight}`}>{formatRupiah(totalSpent)}</td>
                        <td className={`${styles.td} ${styles.tdRight}`}>{formatRupiah(draftTotal - totalSpent)}</td>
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
    </RequireAuth>
  );
}


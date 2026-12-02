import { useTransactionForm } from '../hooks/useTransactionForm';
import styles from './QuickAddModal.module.css';

export default function QuickAddModal({ onClose }) {
  const {
    type, setType, amount, setAmount, categories, categoryId, setCategoryId,
    wallets, walletId, setWalletId, date, setDate, note, setNote, saving, error, handleSubmit,
  } = useTransactionForm({ onDone: onClose });

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="qa-title"
    >
      <form onSubmit={handleSubmit} className={styles.modal}>
        <div className={styles.header}>
          <h2 id="qa-title" className={styles.title}>
            Catat Transaksi
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className={styles.closeBtn}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div role="group" aria-label="Jenis transaksi" className={styles.typeGroup}>
          <button
            type="button"
            onClick={() => setType('expense')}
            aria-pressed={type === 'expense'}
            className={`${styles.typeBtn} ${type === 'expense' ? styles.typeBtnExpenseActive : ''}`}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => setType('income')}
            aria-pressed={type === 'income'}
            className={`${styles.typeBtn} ${type === 'income' ? styles.typeBtnIncomeActive : ''}`}
          >
            Pemasukan
          </button>
        </div>

        <div className={styles.field}>
          <label htmlFor="qa-jumlah" className={styles.label}>
            Jumlah
          </label>
          <div className={styles.amountBox}>
            <span className={styles.currency}>Rp</span>
            <input
              id="qa-jumlah"
              type="text"
              inputMode="numeric"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="0"
              className={styles.amountInput}
            />
          </div>
        </div>

        <div className={styles.grid2}>
          <div className={styles.field}>
            <label htmlFor="qa-kategori" className={styles.label}>
              Kategori
            </label>
            <select
              id="qa-kategori"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={styles.input}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor="qa-dompet" className={styles.label}>
              Dompet
            </label>
            <select
              id="qa-dompet"
              value={walletId}
              onChange={(e) => setWalletId(e.target.value)}
              className={styles.input}
            >
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.grid2}>
          <div className={styles.field}>
            <label htmlFor="qa-tanggal" className={styles.label}>
              Tanggal
            </label>
            <input
              id="qa-tanggal"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={styles.input}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="qa-catatan" className={styles.label}>
              Catatan
            </label>
            <input
              id="qa-catatan"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Opsional"
              className={styles.input}
            />
          </div>
        </div>

        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}

        <div className={styles.footer}>
          <button
            type="button"
            onClick={onClose}
            className={styles.cancelBtn}
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className={styles.submitBtn}
          >
            {saving ? 'Menyimpan…' : 'Simpan Transaksi'}
          </button>
        </div>
      </form>
    </div>
  );
}


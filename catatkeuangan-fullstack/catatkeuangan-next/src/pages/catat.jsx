import { useRouter } from 'next/router';
import RequireAuth from '../components/RequireAuth';
import { useTransactionForm } from '../hooks/useTransactionForm';
import styles from '../styles/AddTransaction.module.css';

export default function AddTransactionPage() {
  const router = useRouter();
  const {
    type, setType, amount, setAmount, categories, categoryId, setCategoryId,
    wallets, walletId, setWalletId, date, setDate, note, setNote, saving, error, handleSubmit,
  } = useTransactionForm();

  return (
    <RequireAuth>
      <div className={styles.page}>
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
          <h1 className={styles.title}>Catat Transaksi</h1>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div role="group" aria-label="Jenis transaksi" className={styles.typeGroup}>
            <button
              type="button"
              onClick={() => setType('expense')}
              aria-pressed={type === 'expense'}
              className={`${styles.typeBtn} ${type === 'expense' ? styles.typeBtnExpense : ''}`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              aria-pressed={type === 'income'}
              className={`${styles.typeBtn} ${type === 'income' ? styles.typeBtnIncome : ''}`}
            >
              Pemasukan
            </button>
          </div>

          <div className={styles.field}>
            <label htmlFor="m-jumlah" className={styles.label}>
              Jumlah
            </label>
            <div className={styles.amountBox}>
              <span className={styles.currency}>Rp</span>
              <input
                id="m-jumlah"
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

          <div className={styles.field}>
            <span id="m-kat" className={styles.label}>
              Kategori
            </span>
            <div role="group" aria-labelledby="m-kat" className={styles.catWrap}>
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoryId(c.id)}
                  aria-pressed={categoryId === c.id}
                  className={categoryId === c.id ? styles.catBtnActive : styles.catBtn}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="m-dompet" className={styles.label}>
              Dompet
            </label>
            <select
              id="m-dompet"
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

          <div className={styles.field}>
            <label htmlFor="m-tanggal" className={styles.label}>
              Tanggal
            </label>
            <input
              id="m-tanggal"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="m-catatan" className={styles.label}>
              Catatan
            </label>
            <input
              id="m-catatan"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Opsional"
              className={styles.input}
            />
          </div>

          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}

          <div className={styles.submitWrap}>
            <button type="submit" disabled={saving} className={styles.submitBtn}>
              {saving ? 'Menyimpan…' : 'Simpan Transaksi'}
            </button>
          </div>
        </form>
      </div>
    </RequireAuth>
  );
}


import { useTransactionForm } from '../hooks/useTransactionForm';

export default function QuickAddModal({ onClose }) {
  const {
    type, setType, amount, setAmount, categories, categoryId, setCategoryId,
    wallets, walletId, setWalletId, date, setDate, note, setNote, saving, error, handleSubmit,
  } = useTransactionForm({ onDone: onClose });

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink/45 px-4 pb-6 pt-24"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qa-title"
    >
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-md flex-col gap-4 rounded-3xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="qa-title" className="font-display text-xl font-bold">
            Catat Transaksi
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F1FE] text-muted2"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div role="group" aria-label="Jenis transaksi" className="grid grid-cols-2 gap-1 rounded-xl bg-soft p-1">
          <button
            type="button"
            onClick={() => setType('expense')}
            aria-pressed={type === 'expense'}
            className={`h-11 rounded-lg text-sm font-semibold ${type === 'expense' ? 'bg-brand text-white' : 'text-brand-text'}`}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => setType('income')}
            aria-pressed={type === 'income'}
            className={`h-11 rounded-lg text-sm font-semibold ${type === 'income' ? 'bg-teal-dark text-white' : 'text-brand-text'}`}
          >
            Pemasukan
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="qa-jumlah" className="text-xs font-semibold text-muted2">
            Jumlah
          </label>
          <div className="flex h-14 items-center gap-2 rounded-2xl border-[1.5px] border-[#C9BDF3] bg-page px-4">
            <span className="font-display text-xl font-semibold text-brand-dark">Rp</span>
            <input
              id="qa-jumlah"
              type="text"
              inputMode="numeric"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="0"
              className="min-w-0 flex-1 border-0 bg-transparent font-display text-2xl font-bold outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="qa-kategori" className="text-xs font-semibold text-muted2">
              Kategori
            </label>
            <select
              id="qa-kategori"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-12 rounded-xl border border-inputBorder bg-white px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="qa-dompet" className="text-xs font-semibold text-muted2">
              Dompet
            </label>
            <select
              id="qa-dompet"
              value={walletId}
              onChange={(e) => setWalletId(e.target.value)}
              className="h-12 rounded-xl border border-inputBorder bg-white px-3 text-sm"
            >
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="qa-tanggal" className="text-xs font-semibold text-muted2">
              Tanggal
            </label>
            <input
              id="qa-tanggal"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-12 rounded-xl border border-inputBorder bg-white px-3 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="qa-catatan" className="text-xs font-semibold text-muted2">
              Catatan
            </label>
            <input
              id="qa-catatan"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Opsional"
              className="h-12 rounded-xl border border-inputBorder bg-white px-3 text-sm"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-1 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-12 flex-1 rounded-xl border border-inputBorder bg-white text-[15px] font-semibold text-brand-text"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-12 flex-[2] rounded-xl bg-brand text-[15px] font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
          >
            {saving ? 'Menyimpan…' : 'Simpan Transaksi'}
          </button>
        </div>
      </form>
    </div>
  );
}

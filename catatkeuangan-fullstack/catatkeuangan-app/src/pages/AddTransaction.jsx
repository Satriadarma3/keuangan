import { useNavigate } from 'react-router-dom';
import { useTransactionForm } from '../hooks/useTransactionForm';

// Halaman penuh untuk layar sempit (mobile), dipakai lewat rute /catat.
// Di layar lebar, Navbar memakai QuickAddModal sebagai pop-up; kontennya sama.
export default function AddTransaction() {
  const navigate = useNavigate();
  const {
    type, setType, amount, setAmount, categories, categoryId, setCategoryId,
    wallets, walletId, setWalletId, date, setDate, note, setNote, saving, error, handleSubmit,
  } = useTransactionForm();

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-page">
      <header className="flex h-16 items-center gap-1 bg-white px-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Kembali"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-ink"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 6-6 6 6 6" />
          </svg>
        </button>
        <h1 className="font-display text-[19px] font-bold tracking-tight">Catat Transaksi</h1>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4.5 px-4 pb-6 pt-5">
        <div role="group" aria-label="Jenis transaksi" className="grid grid-cols-2 gap-1 rounded-2xl bg-soft p-1">
          <button
            type="button"
            onClick={() => setType('expense')}
            aria-pressed={type === 'expense'}
            className={`h-11 rounded-[10px] text-sm font-semibold ${type === 'expense' ? 'bg-brand text-white' : 'text-brand-text'}`}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => setType('income')}
            aria-pressed={type === 'income'}
            className={`h-11 rounded-[10px] text-sm font-semibold ${type === 'income' ? 'bg-teal-dark text-white' : 'text-brand-text'}`}
          >
            Pemasukan
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="m-jumlah" className="text-xs font-semibold text-muted2">
            Jumlah
          </label>
          <div className="flex h-16 items-center gap-2.5 rounded-2xl border-[1.5px] border-[#C9BDF3] bg-white px-4">
            <span className="font-display text-xl font-semibold text-brand-dark">Rp</span>
            <input
              id="m-jumlah"
              type="text"
              inputMode="numeric"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="0"
              className="min-w-0 flex-1 border-0 bg-transparent font-display text-[30px] font-bold outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span id="m-kat" className="text-xs font-semibold text-muted2">
            Kategori
          </span>
          <div role="group" aria-labelledby="m-kat" className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategoryId(c.id)}
                aria-pressed={categoryId === c.id}
                className={
                  categoryId === c.id
                    ? 'h-11 rounded-full border-[1.5px] border-brand-dark bg-soft px-4 text-sm font-bold text-brand-darker'
                    : 'h-11 rounded-full border border-inputBorder bg-white px-4 text-sm font-medium text-muted2'
                }
              >
                {c.name}
                </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="m-dompet" className="text-xs font-semibold text-muted2">
            Dompet
          </label>
          <select
            id="m-dompet"
            value={walletId}
            onChange={(e) => setWalletId(e.target.value)}
            className="h-[52px] rounded-2xl border border-inputBorder bg-white px-3.5 text-[15px]"
          >
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="m-tanggal" className="text-xs font-semibold text-muted2">
            Tanggal
          </label>
          <input
            id="m-tanggal"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-[52px] rounded-2xl border border-inputBorder bg-white px-3.5 text-[15px]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="m-catatan" className="text-xs font-semibold text-muted2">
            Catatan
          </label>
          <input
            id="m-catatan"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Opsional"
            className="h-[52px] rounded-2xl border border-inputBorder bg-white px-3.5 text-[15px]"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-auto pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex h-[52px] w-full items-center justify-center rounded-2xl bg-brand text-base font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
          >
            {saving ? 'Menyimpan…' : 'Simpan Transaksi'}
          </button>
        </div>
      </form>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import BackgroundPattern from '../components/BackgroundPattern';
import { getWallet } from '../api/wallets';
import { formatDateId, formatRupiah } from '../utils/format';

export default function Success() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const tx = state;
  const [wallet, setWallet] = useState(null);

  // saldo dompet sesudah transaksi disimpan (sudah dihitung backend)
  useEffect(() => {
    if (tx?.walletId) getWallet(tx.walletId).then(setWallet).catch(() => setWallet(null));
  }, [tx?.walletId]);

  // Dibuka langsung tanpa state (mis. refresh): tidak ada transaksi untuk ditampilkan
  if (!tx) return <Navigate to="/" replace />;

  const walletName = wallet?.name || tx.walletName;
  const isIncome = tx.type === 'income';

  return (
    <div className="relative mx-auto flex min-h-screen max-w-md flex-col overflow-hidden bg-page">
      <BackgroundPattern />
      <header className="relative flex h-16 items-center gap-1 px-3">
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
      </header>

      <main className="relative flex flex-1 flex-col items-center justify-center gap-7 px-6 pb-6 pt-3 text-center">
        <span aria-hidden="true" className="flex h-24 w-24 items-center justify-center rounded-full bg-brand text-white">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12 5 5 9-10" />
          </svg>
        </span>

        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[26px] font-bold tracking-tight">Transaksi Tersimpan</h1>
          <p className="max-w-[280px] text-[15px] text-muted">
            Catatan {isIncome ? 'pemasukan' : 'pengeluaran'}mu sudah ditambahkan ke dompet {walletName}.
          </p>
        </div>

        <div className="w-full max-w-[320px] rounded-[20px] border border-border bg-white p-5 text-left">
          <div className="flex items-center gap-3">
            <span className={`flex h-11 w-11 flex-none items-center justify-center rounded-xl ${isIncome ? 'bg-teal-soft text-teal' : 'bg-soft text-brand-hover'}`}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {isIncome ? <path d="M17 7 7 17M17 17H7V7" /> : <path d="M4 3v7a2 2 0 0 0 2 2 2 2 0 0 0 2-2V3M6 3v18M18 21V3c-2.5 1-4 4-4 8 0 2 1 3 4 3" />}
              </svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-semibold">{tx.note || tx.category}</span>
              <span className="block truncate text-xs text-muted">
                {tx.category} · {walletName}
              </span>
            </span>
            <span className="whitespace-nowrap text-base font-bold tabular-nums">
              {isIncome ? '+' : '−'}
              {formatRupiah(tx.amount)}
            </span>
          </div>
          <div className="my-3.5 h-px bg-[#EFEAFB]" />
          <div className="flex justify-between gap-2 text-[13px] text-muted">
            <span>Tanggal</span>
            <span>{formatDateId(tx.date)}</span>
          </div>
          <div className="flex justify-between gap-2 pt-1.5 text-[13px] text-muted">
            <span>Saldo {walletName} sekarang</span>
            <span className="font-semibold text-ink">{wallet ? formatRupiah(wallet.balance) : '…'}</span>
          </div>
        </div>
      </main>

      <div className="relative flex flex-col gap-2.5 px-4 pb-5 pt-3">
        <Link
          to="/"
          className="flex h-[52px] items-center justify-center rounded-2xl bg-brand text-base font-semibold text-white hover:bg-brand-hover"
        >
          Kembali ke Dashboard
        </Link>
        <Link
          to="/catat"
          className="flex h-[52px] items-center justify-center rounded-2xl border border-inputBorder bg-white text-base font-semibold text-brand-text"
        >
          Catat Transaksi Lain
        </Link>
      </div>
    </div>
  );
}

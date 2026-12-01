import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../api/auth';
import BackgroundPattern from '../components/BackgroundPattern';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // TODO: backend harus mengembalikan { token, user } pada POST /api/auth/login
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Email atau kata sandi salah.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-wrap bg-page">
      {/* Panel merek */}
      <section className="relative flex-1 basis-[560px] overflow-hidden bg-brand p-10 text-white sm:p-14">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <span className="absolute -right-56 -bottom-56 h-[640px] w-[640px] rounded-full border border-white/25" />
          <span className="absolute -right-28 -bottom-28 h-[440px] w-[440px] rounded-full border border-white/25" />
          <span className="absolute -right-8 -bottom-8 h-64 w-64 rounded-full bg-teal" />
          <span className="absolute -left-20 -top-20 h-60 w-60 rounded-full border border-white/25" />
        </div>

        <div className="relative flex h-full flex-col justify-between gap-10">
          <span className="flex items-center gap-2 font-display text-xl font-bold">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white text-brand">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5" />
                <path d="M16 13h2" />
              </svg>
            </span>
            CatatKeuangan
          </span>

          <div className="flex max-w-md flex-col gap-7">
            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-[46px]">
              Catat setiap rupiah, tenang setiap hari.
            </h1>
            <ul className="flex flex-col gap-3.5 text-[15px] text-soft sm:text-base">
              {['Saldo semua dompet dalam satu layar', 'Pemasukan dibagi ke anggaran yang jelas', 'Riwayat bulanan untuk melihat sisa uangmu'].map(
                (t) => (
                  <li key={t} className="flex items-center gap-3">
                    <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-brand-dark">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m5 12 5 5 9-10" />
                      </svg>
                    </span>
                    {t}
                  </li>
                )
              )}
            </ul>
          </div>

          <span className="text-xs text-soft">© 2026 CatatKeuangan</span>
        </div>
      </section>

      {/* Form */}
      <section className="relative flex flex-1 basis-[480px] items-center justify-center overflow-hidden p-6 sm:p-12">
        <BackgroundPattern />
        <form onSubmit={handleSubmit} className="relative flex w-full max-w-md flex-col gap-5 rounded-3xl border border-border bg-white p-9 shadow-lg">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight">Masuk</h2>
            <p className="mt-1.5 text-[15px] text-muted">Selamat datang kembali. Lanjutkan mencatat keuanganmu.</p>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="l-email" className="text-xs font-semibold text-muted2">
              Email
            </label>
            <input
              id="l-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="h-13 h-[52px] rounded-2xl border border-inputBorder px-3.5 text-[15px]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="l-sandi" className="text-xs font-semibold text-muted2">
                Kata sandi
              </label>
              <a href="#lupa-sandi" className="text-xs font-semibold text-brand-hover">
                Lupa kata sandi?
              </a>
            </div>
            <input
              id="l-sandi"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="h-[52px] rounded-2xl border border-inputBorder px-3.5 text-[15px]"
            />
          </div>

          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-muted2">
            <input type="checkbox" className="h-5 w-5 accent-brand" />
            Ingat saya di perangkat ini
          </label>

          <button
            type="submit"
            disabled={loading}
            className="flex h-[52px] items-center justify-center rounded-2xl bg-brand text-base font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
          >
            {loading ? 'Memproses…' : 'Masuk'}
          </button>

          <p className="text-center text-sm text-muted">
            Belum punya akun?{' '}
            <Link to="/register" className="font-semibold text-brand-hover hover:underline">
              Daftar sekarang
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}

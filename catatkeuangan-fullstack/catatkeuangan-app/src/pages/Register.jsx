import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../api/auth';
import BackgroundPattern from '../components/BackgroundPattern';

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // Validasi frontend
    if (name.trim().length < 2) {
      setError('Nama minimal 2 karakter.');
      return;
    }
    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Gagal mendaftar. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  // Indikator kekuatan password
  function getPasswordStrength() {
    if (!password) return { level: 0, text: '', color: '' };
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1) return { level: 1, text: 'Lemah', color: 'bg-red-400' };
    if (score <= 2) return { level: 2, text: 'Cukup', color: 'bg-yellow-400' };
    if (score <= 3) return { level: 3, text: 'Baik', color: 'bg-blue-400' };
    return { level: 4, text: 'Kuat', color: 'bg-green-500' };
  }

  const strength = getPasswordStrength();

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
              Mulai kelola keuanganmu hari ini.
            </h1>
            <ul className="flex flex-col gap-3.5 text-[15px] text-soft sm:text-base">
              {[
                'Gratis, tanpa biaya berlangganan',
                'Data aman dan privasi terjaga',
                'Langsung mulai catat dalam hitungan detik',
              ].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-brand-dark">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m5 12 5 5 9-10" />
                    </svg>
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <span className="text-xs text-soft">© 2026 CatatKeuangan</span>
        </div>
      </section>

      {/* Form Register */}
      <section className="relative flex flex-1 basis-[480px] items-center justify-center overflow-hidden p-6 sm:p-12">
        <BackgroundPattern />
        <form onSubmit={handleSubmit} className="relative flex w-full max-w-md flex-col gap-4 rounded-3xl border border-border bg-white p-9 shadow-lg">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight">Daftar</h2>
            <p className="mt-1.5 text-[15px] text-muted">Buat akun baru dan mulai catat keuanganmu.</p>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {/* Nama Lengkap */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="r-name" className="text-xs font-semibold text-muted2">
              Nama Lengkap
            </label>
            <input
              id="r-name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masukkan nama lengkap"
              className="h-[52px] rounded-2xl border border-inputBorder px-3.5 text-[15px] transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="r-email" className="text-xs font-semibold text-muted2">
              Email
            </label>
            <input
              id="r-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="h-[52px] rounded-2xl border border-inputBorder px-3.5 text-[15px] transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>

          {/* Kata Sandi */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="r-password" className="text-xs font-semibold text-muted2">
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="r-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="h-[52px] w-full rounded-2xl border border-inputBorder px-3.5 pr-12 text-[15px] transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-ink"
                aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
            {/* Password strength indicator */}
            {password && (
              <div className="flex items-center gap-2 mt-1">
                <div className="flex flex-1 gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        i <= strength.level ? strength.color : 'bg-gray-200'
                      }`}
                    />
                  ))}
                </div>
                <span className={`text-xs font-medium ${
                  strength.level <= 1 ? 'text-red-500' :
                  strength.level <= 2 ? 'text-yellow-600' :
                  strength.level <= 3 ? 'text-blue-500' : 'text-green-600'
                }`}>
                  {strength.text}
                </span>
              </div>
            )}
          </div>

          {/* Konfirmasi Kata Sandi */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="r-confirm" className="text-xs font-semibold text-muted2">
              Konfirmasi Kata Sandi
            </label>
            <input
              id="r-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi"
              className={`h-[52px] rounded-2xl border px-3.5 text-[15px] transition-colors focus:outline-none focus:ring-2 ${
                confirmPassword && confirmPassword !== password
                  ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
                  : confirmPassword && confirmPassword === password
                  ? 'border-green-300 focus:border-green-400 focus:ring-green-100'
                  : 'border-inputBorder focus:border-brand focus:ring-brand/20'
              }`}
            />
            {confirmPassword && confirmPassword !== password && (
              <p className="text-xs text-red-500 mt-0.5">Kata sandi tidak cocok</p>
            )}
            {confirmPassword && confirmPassword === password && (
              <p className="text-xs text-green-600 mt-0.5">Kata sandi cocok ✓</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || (confirmPassword && confirmPassword !== password)}
            className="flex h-[52px] items-center justify-center rounded-2xl bg-brand text-base font-semibold text-white hover:bg-brand-hover disabled:opacity-60 transition-colors mt-1"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Mendaftarkan...
              </span>
            ) : 'Buat Akun'}
          </button>

          <p className="text-center text-sm text-muted">
            Sudah punya akun?{' '}
            <Link to="/login" className="font-semibold text-brand-hover hover:underline">
              Masuk di sini
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}


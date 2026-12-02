import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { register } from '../api/auth';
import BackgroundPattern from '../components/BackgroundPattern';
import styles from '../styles/Auth.module.css';

export default function RegisterPage() {
  const router = useRouter();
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
      router.push('/');
    } catch (err) {
      setError(err.message || 'Gagal mendaftar. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  function getPasswordStrength() {
    if (!password) return { level: 0, text: '', barClass: '', textClass: '' };
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1) return { level: 1, text: 'Lemah', barClass: styles.strength1, textClass: styles.textWeak };
    if (score <= 2) return { level: 2, text: 'Cukup', barClass: styles.strength2, textClass: styles.textFair };
    if (score <= 3) return { level: 3, text: 'Baik', barClass: styles.strength3, textClass: styles.textGood };
    return { level: 4, text: 'Kuat', barClass: styles.strength4, textClass: styles.textStrong };
  }

  const strength = getPasswordStrength();

  return (
    <div className={styles.page}>
      <section className={styles.brandPanel}>
        <div aria-hidden="true" className={styles.decor}>
          <span className={`${styles.circle} ${styles.ring1}`} />
          <span className={`${styles.circle} ${styles.ring2}`} />
          <span className={`${styles.circle} ${styles.dotTeal}`} />
          <span className={`${styles.circle} ${styles.ring3}`} />
        </div>

        <div className={styles.brandInner}>
          <span className={styles.logo}>
            <span className={styles.logoIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5" />
                <path d="M16 13h2" />
              </svg>
            </span>
            CatatKeuangan
          </span>

          <div className={styles.hero}>
            <h1 className={styles.heroTitle}>Mulai kelola keuanganmu hari ini.</h1>
            <ul className={styles.featureList}>
              {[
                'Gratis, tanpa biaya berlangganan',
                'Data aman dan privasi terjaga',
                'Langsung mulai catat dalam hitungan detik',
              ].map((t) => (
                <li key={t} className={styles.featureItem}>
                  <span className={styles.checkCircle}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m5 12 5 5 9-10" />
                    </svg>
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <span className={styles.copyright}>© 2026 CatatKeuangan</span>
        </div>
      </section>

      <section className={styles.formSection}>
        <BackgroundPattern />
        <form onSubmit={handleSubmit} className={styles.card}>
          <div>
            <h2 className={styles.cardTitle}>Daftar</h2>
            <p className={styles.cardSubtitle}>Buat akun baru dan mulai catat keuanganmu.</p>
          </div>

          {error && (
            <p role="alert" className={styles.alertError}>
              {error}
            </p>
          )}

          <div className={styles.field}>
            <label htmlFor="r-name" className={styles.label}>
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
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="r-email" className={styles.label}>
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
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="r-password" className={styles.label}>
              Kata Sandi
            </label>
            <div className={styles.inputWrap}>
              <input
                id="r-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className={`${styles.input} ${styles.inputWithIcon}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={styles.eyeBtn}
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

            {password && (
              <div className={styles.strengthRow}>
                <div className={styles.strengthBars}>
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`${styles.strengthBar} ${i <= strength.level ? strength.barClass : ''}`}
                    />
                  ))}
                </div>
                <span className={`${styles.strengthText} ${strength.textClass}`}>
                  {strength.text}
                </span>
              </div>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="r-confirm" className={styles.label}>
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
              className={`${styles.input} ${
                confirmPassword && confirmPassword !== password
                  ? styles.inputInvalid
                  : confirmPassword && confirmPassword === password
                  ? styles.inputValid
                  : ''
              }`}
            />
            {confirmPassword && confirmPassword !== password && (
              <p className={styles.matchErr}>Kata sandi tidak cocok</p>
            )}
            {confirmPassword && confirmPassword === password && (
              <p className={styles.matchOk}>Kata sandi cocok ✓</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || (confirmPassword && confirmPassword !== password)}
            className={styles.submitBtn}
          >
            {loading ? 'Mendaftarkan…' : 'Buat Akun'}
          </button>

          <p className={styles.switchText}>
            Sudah punya akun?{' '}
            <Link href="/login" className={styles.switchLink}>
              Masuk di sini
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}


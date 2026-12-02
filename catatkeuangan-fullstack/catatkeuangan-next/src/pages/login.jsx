import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { login } from '../api/auth';
import BackgroundPattern from '../components/BackgroundPattern';
import styles from '../styles/Auth.module.css';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      router.push('/');
    } catch (err) {
      setError(err.message || 'Email atau kata sandi salah.');
    } finally {
      setLoading(false);
    }
  }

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
            <h1 className={styles.heroTitle}>Catat setiap rupiah, tenang setiap hari.</h1>
            <ul className={styles.featureList}>
              {[
                'Saldo semua dompet dalam satu layar',
                'Pemasukan dibagi ke anggaran yang jelas',
                'Riwayat bulanan untuk melihat sisa uangmu',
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
            <h2 className={styles.cardTitle}>Masuk</h2>
            <p className={styles.cardSubtitle}>Selamat datang kembali. Lanjutkan mencatat keuanganmu.</p>
          </div>

          {error && (
            <p role="alert" className={styles.alertError}>
              {error}
            </p>
          )}

          <div className={styles.field}>
            <label htmlFor="l-email" className={styles.label}>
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
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label htmlFor="l-sandi" className={styles.label}>
                Kata sandi
              </label>
              <a href="#lupa-sandi" className={styles.forgotLink}>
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
              className={styles.input}
            />
          </div>

          <label className={styles.remember}>
            <input type="checkbox" className={styles.checkbox} />
            Ingat saya di perangkat ini
          </label>

          <button type="submit" disabled={loading} className={styles.submitBtn}>
            {loading ? 'Memproses…' : 'Masuk'}
          </button>

          <p className={styles.switchText}>
            Belum punya akun?{' '}
            <Link href="/register" className={styles.switchLink}>
              Daftar sekarang
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}


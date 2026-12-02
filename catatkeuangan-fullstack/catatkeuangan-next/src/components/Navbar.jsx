import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { getStoredUser, logout } from '../api/auth';
import styles from './Navbar.module.css';

export default function Navbar({ userName: userNameProp, onOpenQuickAdd }) {
  const [storedName, setStoredName] = useState('Pengguna');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();
  const { pathname } = router;

  useEffect(() => {
    const name = getStoredUser()?.name;
    if (name) setStoredName(name);
  }, []);

  const userName = userNameProp || storedName;

  const navItems = [
    { label: 'Dashboard', href: '/' },
    { label: 'Transaksi', href: '/transaksi' },
    { label: 'Anggaran', href: '/anggaran' },
    { label: 'Dompet', href: '/dompet' },
  ];

  function handleLogout() {
    logout();
    router.push('/login');
  }

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          <span className={styles.brandIcon}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5" />
              <path d="M16 13h2" />
            </svg>
          </span>
          CatatKeuangan
        </Link>

        <nav className={styles.navDesktop} aria-label="Navigasi utama">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={active ? styles.navLinkActive : styles.navLink}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            onClick={onOpenQuickAdd}
            className={styles.quickAddBtn}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span className={styles.quickAddLabel}>Catat Transaksi</span>
          </button>

          <div className={styles.profileWrap}>
            <button
              type="button"
              onClick={() => setIsProfileOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={isProfileOpen}
              className={styles.profileBtn}
            >
              <span className={styles.avatar}>{userName.charAt(0)}</span>
              <span className={styles.userName}>{userName}</span>
            </button>
            {isProfileOpen && (
              <div className={styles.dropdown}>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`${styles.dropdownItem} ${styles.logoutBtn}`}
                >
                  Keluar
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            aria-label="Buka menu navigasi"
            className={styles.mobileToggle}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <nav aria-label="Menu mobile" className={styles.mobileNav}>
          <div className={styles.mobileList}>
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={active ? styles.mobileLinkActive : styles.mobileLink}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}


import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getStoredUser, logout } from '../api/auth';

export default function Navbar({ userName: userNameProp, onOpenQuickAdd }) {
  const userName = userNameProp || getStoredUser()?.name || 'Pengguna';
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Dashboard', href: '/' },
    { label: 'Transaksi', href: '/transaksi' },
    { label: 'Anggaran', href: '/anggaran' },
    { label: 'Dompet', href: '/dompet' },
  ];

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link
          to="/"
          className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-ink"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-brand text-white">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5" />
              <path d="M16 13h2" />
            </svg>
          </span>
          CatatKeuangan
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={active ? 'page' : undefined}
                className={
                  active
                    ? 'flex h-11 items-center rounded-xl bg-soft px-4 text-sm font-semibold text-brand-dark'
                    : 'flex h-11 items-center rounded-xl px-4 text-sm font-medium text-muted2 hover:bg-[#F4F1FE]'
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenQuickAdd}
            className="flex h-11 items-center gap-2 rounded-xl bg-brand px-3.5 text-sm font-medium text-white hover:bg-brand-hover"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span className="hidden sm:inline">Catat Transaksi</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsProfileOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={isProfileOpen}
              className="flex h-11 items-center gap-2 rounded-xl border border-border bg-white pl-2 pr-3 text-sm font-medium text-ink"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-soft text-xs font-bold text-brand-dark">
                {userName.charAt(0)}
              </span>
              <span className="hidden sm:inline">{userName}</span>
            </button>
            {isProfileOpen && (
              <div className="absolute right-0 top-[52px] w-52 rounded-xl border border-border bg-white py-1 shadow-lg">
                <Link to="/pengaturan" className="block rounded-lg px-4 py-2 text-sm text-ink hover:bg-gray-50">
                  Pengaturan Akun
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="block w-full rounded-lg px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-50"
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
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-white text-ink md:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <nav aria-label="Menu mobile" className="border-t border-border bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={
                    active
                      ? 'rounded-md bg-soft px-3 py-2 text-sm font-semibold text-brand-dark'
                      : 'rounded-md px-3 py-2 text-sm font-medium text-muted2 hover:bg-gray-50'
                  }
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

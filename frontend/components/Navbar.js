'use client';
import Link from 'next/link';
import { useAuth } from './AuthProvider';
import { LANGS, useT } from '@/lib/i18n';

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { lang, setLang, t } = useT();
  return (
    <header className="nav">
      <Link href="/" className="logo">Skill<span>Swap</span></Link>
      <nav>
        <select className="lang" value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language">
          {LANGS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        {loading ? null : user ? (
          <>
            {user.role === 'admin' && <Link href="/admin">{t('nav.admin')}</Link>}
            <Link href="/profile">{user.name}</Link>
            <button className="btn ghost" onClick={logout}>{t('nav.logout')}</button>
          </>
        ) : (
          <>
            <Link href="/login">{t('nav.login')}</Link>
            <Link href="/register" className="btn">{t('nav.register')}</Link>
          </>
        )}
      </nav>
    </header>
  );
}

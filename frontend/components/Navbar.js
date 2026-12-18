'use client';
import Link from 'next/link';
import { useAuth } from './AuthProvider';

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  return (
    <header className="nav">
      <Link href="/" className="logo">Skill<span>Swap</span></Link>
      <nav>
        {loading ? null : user ? (
          <>
            {user.role === 'admin' && <Link href="/admin">Админка</Link>}
            <Link href="/profile">{user.name}</Link>
            <button className="btn ghost" onClick={logout}>Выйти</button>
          </>
        ) : (
          <>
            <Link href="/login">Войти</Link>
            <Link href="/register" className="btn">Регистрация</Link>
          </>
        )}
      </nav>
    </header>
  );
}

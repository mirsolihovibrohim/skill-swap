'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from './AuthProvider';

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [details, setDetails] = useState([]);
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const toVerify = () => router.push(`/verify?email=${encodeURIComponent(form.email)}`);

  async function submit(e) {
    e.preventDefault();
    setError(''); setDetails([]); setBusy(true);
    try {
      if (isRegister) {
        const d = await register(form);
        if (d.accessToken) router.push('/profile');
        else toVerify();
      } else {
        await login({ email: form.email, password: form.password });
        router.push('/profile');
      }
    } catch (err) {
      // Вход в аккаунт с неподтверждённой почтой: отправляем на страницу ввода кода
      if (err.details && err.details.needsVerification) return toVerify();
      setError(err.message);
      setDetails(Array.isArray(err.details) ? err.details : []);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h1>{isRegister ? 'Создать аккаунт' : 'С возвращением'}</h1>
      {isRegister && (
        <label>Имя<input name="name" value={form.name} onChange={change} required /></label>
      )}
      <label>Email<input name="email" type="email" value={form.email} onChange={change} required /></label>
      <label>Пароль<input name="password" type="password" value={form.password} onChange={change} required /></label>
      {error && (
        <div className="error">
          {error}
          {details.map((d) => <div key={d.field + d.message}>• {d.message}</div>)}
        </div>
      )}
      <button className="btn" disabled={busy}>{busy ? 'Подождите...' : isRegister ? 'Зарегистрироваться' : 'Войти'}</button>
      <p className="muted">
        {isRegister ? <>Уже есть аккаунт? <Link href="/login">Войти</Link></> : <>Нет аккаунта? <Link href="/register">Регистрация</Link></>}
      </p>
    </form>
  );
}
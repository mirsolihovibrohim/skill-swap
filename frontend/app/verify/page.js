'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { api } from '@/lib/api';

function VerifyForm() {
  const email = useSearchParams().get('email') || '';
  const { verify } = useAuth();
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(60); // секунд до повторной отправки

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function submit(e) {
    e.preventDefault();
    setError(''); setInfo(''); setBusy(true);
    try {
      await verify({ email, code });
      router.push('/profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError(''); setInfo('');
    try {
      await api('/auth/resend-code', { method: 'POST', body: { email } });
      setInfo('Новый код отправлен');
      setWait(60);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!email) return <p className="muted center">Не указан email. Вернись на страницу регистрации.</p>;

  return (
    <form className="card form" onSubmit={submit}>
      <h1>Подтверди email</h1>
      <p className="muted" style={{ textAlign: 'center' }}>Мы отправили 6-значный код на <b>{email}</b>. Проверь также папку «Спам».</p>
      <input
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        placeholder="000000"
        inputMode="numeric"
        autoFocus
        style={{ textAlign: 'center', letterSpacing: 8, fontSize: '1.5rem' }}
        required
      />
      {error && <div className="error">{error}</div>}
      {info && <div className="ok">{info}</div>}
      <button className="btn" disabled={busy || code.length !== 6}>{busy ? 'Проверяем...' : 'Подтвердить'}</button>
      <button type="button" className="btn ghost" disabled={wait > 0} onClick={resend}>
        {wait > 0 ? `Отправить код повторно (${wait})` : 'Отправить код повторно'}
      </button>
    </form>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<p className="muted center">Загрузка...</p>}>
      <VerifyForm />
    </Suspense>
  );
}
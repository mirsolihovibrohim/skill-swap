'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { api } from '@/lib/api';
import { useT } from '@/lib/i18n';

function VerifyForm() {
  const email = useSearchParams().get('email') || '';
  const { verify } = useAuth();
  const router = useRouter();
  const { t } = useT();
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
      setInfo(t('verify.resent'));
      setWait(60);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!email) return <p className="muted center">{t('verify.noEmail')}</p>;

  return (
    <form className="card form" onSubmit={submit}>
      <h1>{t('verify.title')}</h1>
      <p className="muted" style={{ textAlign: 'center' }}>{t('verify.sent')} <b>{email}</b>. {t('verify.spam')}</p>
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
      <button className="btn" disabled={busy || code.length !== 6}>{busy ? t('verify.checking') : t('verify.confirm')}</button>
      <button type="button" className="btn ghost" disabled={wait > 0} onClick={resend}>
        {wait > 0 ? `${t('verify.resend')} (${wait})` : t('verify.resend')}
      </button>
    </form>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<p className="muted center">...</p>}>
      <VerifyForm />
    </Suspense>
  );
}
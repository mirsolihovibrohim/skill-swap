'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import { api } from '@/lib/api';
import { useT } from '@/lib/i18n';

export default function ForgotPage() {
  const { resetPassword } = useAuth();
  const router = useRouter();
  const { t } = useT();
  const [step, setStep] = useState(1); // 1: email, 2: код + новый пароль
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [error, setError] = useState('');
  const [details, setDetails] = useState([]);
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(fn) {
    setError(''); setDetails([]); setInfo(''); setBusy(true);
    try { await fn(); }
    catch (err) {
      setError(err.message);
      setDetails(Array.isArray(err.details) ? err.details : []);
    } finally { setBusy(false); }
  }

  const sendCode = (e) => {
    e.preventDefault();
    run(async () => {
      const d = await api('/auth/forgot-password', { method: 'POST', body: { email } });
      setInfo(d.message);
      setStep(2);
    });
  };

  const reset = (e) => {
    e.preventDefault();
    if (password !== password2) return setError(t('common.mismatch'));
    run(async () => {
      await resetPassword({ email, code, password });
      router.push('/profile');
    });
  };

  return step === 1 ? (
    <form className="card form" onSubmit={sendCode}>
      <h1>{t('forgot.title')}</h1>
      <p className="muted">{t('forgot.sub')}</p>
      <label>{t('auth.email')}<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></label>
      {error && <div className="error">{error}</div>}
      <button className="btn" disabled={busy}>{busy ? t('forgot.sending') : t('forgot.getCode')}</button>
      <p className="muted"><Link href="/login">{t('forgot.back')}</Link></p>
    </form>
  ) : (
    <form className="card form" onSubmit={reset}>
      <h1>{t('forgot.newTitle')}</h1>
      {info && <div className="ok">{info}</div>}
      <label>{t('forgot.code')}
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          placeholder="000000"
          inputMode="numeric"
          style={{ textAlign: 'center', letterSpacing: 8, fontSize: '1.4rem' }}
          required
        />
      </label>
      <label>{t('forgot.newPass')}<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} /></label>
      <label>{t('forgot.repeat')}<input type="password" value={password2} onChange={(e) => setPassword2(e.target.value)} required /></label>
      <p className="muted" style={{ fontSize: '.85rem' }}>{t('forgot.rules')}</p>
      {error && (
        <div className="error">
          {error}
          {details.map((d) => <div key={d.field + d.message}>• {d.message}</div>)}
        </div>
      )}
      <button className="btn" disabled={busy || code.length !== 6}>{busy ? t('forgot.saving') : t('forgot.change')}</button>
      <button type="button" className="btn ghost" disabled={busy} onClick={() => { setStep(1); setCode(''); }}>{t('forgot.again')}</button>
    </form>
  );
}

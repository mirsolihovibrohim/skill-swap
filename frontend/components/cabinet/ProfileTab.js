'use client';
import { useState } from 'react';
import { useAuth } from '../AuthProvider';
import { api } from '@/lib/api';
import { useT } from '@/lib/i18n';

function TelegramBlock() {
  const { user, setUser } = useAuth();
  const { t } = useT();
  const [info, setInfo] = useState(null); // { code, botUsername }
  const [error, setError] = useState('');

  async function refresh() {
    const d = await api('/users/me');
    setUser(d.user);
    if (d.user.telegramLinked) setInfo(null);
  }
  async function getCode() {
    setError('');
    try { setInfo(await api('/telegram/code', { method: 'POST' })); }
    catch (err) { setError(err.message); }
  }
  async function unlink() {
    try { await api('/telegram', { method: 'DELETE' }); await refresh(); }
    catch (err) { setError(err.message); }
  }

  return (
    <div className="card" style={{ maxWidth: 420, margin: '20px auto' }}>
      <h3>{t('tg.title')}</h3>
      {error && <div className="error" style={{ marginTop: 10 }}>{error}</div>}

      {user.telegramLinked ? (
        <>
          <div className="ok" style={{ margin: '12px 0' }}>{t('tg.linked')}</div>
          <button className="btn ghost sm" onClick={unlink}>{t('tg.unlink')}</button>
        </>
      ) : info ? (
        <>
          <p className="muted" style={{ margin: '10px 0' }}>{t('tg.codeInfo')}</p>
          <div className="big-num">/link {info.code}</div>
          {info.botUsername && (
            <p style={{ margin: '10px 0' }}>
              <a href={`https://t.me/${info.botUsername}?start=${info.code}`} target="_blank" rel="noreferrer">
                {t('tg.open', { bot: info.botUsername })}
              </a>
            </p>
          )}
          <button className="btn sm" onClick={refresh}>{t('tg.check')}</button>
        </>
      ) : (
        <>
          <p className="muted" style={{ margin: '10px 0' }}>{t('tg.about')}</p>
          <button className="btn sm" onClick={getCode}>{t('tg.getCode')}</button>
        </>
      )}
    </div>
  );
}

function PasswordBlock() {
  const { changePassword } = useAuth();
  const { t } = useT();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', repeat: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [details, setDetails] = useState([]);
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setMsg(''); setError(''); setDetails([]);
    if (form.newPassword !== form.repeat) return setError(t('common.mismatch'));
    setBusy(true);
    try {
      await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm({ currentPassword: '', newPassword: '', repeat: '' });
      setMsg(t('pass.done'));
    } catch (err) {
      setError(err.message);
      setDetails(Array.isArray(err.details) ? err.details : []);
    } finally { setBusy(false); }
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h3>{t('pass.title')}</h3>
      <label>{t('pass.current')}<input name="currentPassword" type="password" value={form.currentPassword} onChange={change} required /></label>
      <label>{t('pass.new')}<input name="newPassword" type="password" value={form.newPassword} onChange={change} required minLength={8} /></label>
      <label>{t('pass.repeat')}<input name="repeat" type="password" value={form.repeat} onChange={change} required /></label>
      {error && (
        <div className="error">
          {error}
          {details.map((d) => <div key={d.field + d.message}>• {d.message}</div>)}
        </div>
      )}
      {msg && <div className="ok">{msg}</div>}
      <button className="btn" disabled={busy}>{busy ? t('forgot.saving') : t('pass.title')}</button>
    </form>
  );
}

export default function ProfileTab() {
  const { user, setUser } = useAuth();
  const { t } = useT();
  const [form, setForm] = useState({ name: user.name, bio: user.bio });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  async function save(e) {
    e.preventDefault();
    setMsg(''); setError('');
    try {
      const d = await api('/users/me', { method: 'PATCH', body: form });
      setUser(d.user);
      setMsg(t('common.saved'));
    } catch (err) { setError(err.message); }
  }

  return (
    <>
      <form className="card form" onSubmit={save}>
        <div className="avatar">{user.name[0].toUpperCase()}</div>
        <p className="muted">{user.email}</p>
        <label>{t('auth.name')}<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label>{t('profile.about')}<textarea rows="4" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
        {error && <div className="error">{error}</div>}
        {msg && <div className="ok">{msg}</div>}
        <button className="btn">{t('common.save')}</button>
      </form>
      <PasswordBlock />
      <TelegramBlock />
    </>
  );
}
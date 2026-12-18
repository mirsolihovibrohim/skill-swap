'use client';
import { useState } from 'react';
import { useAuth } from '../AuthProvider';
import { api } from '@/lib/api';

function TelegramBlock() {
  const { user, setUser } = useAuth();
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
      <h3>Telegram-уведомления</h3>
      {error && <div className="error" style={{ marginTop: 10 }}>{error}</div>}

      {user.telegramLinked ? (
        <>
          <div className="ok" style={{ margin: '12px 0' }}>Telegram привязан ✅</div>
          <button className="btn ghost sm" onClick={unlink}>Отвязать</button>
        </>
      ) : info ? (
        <>
          <p className="muted" style={{ margin: '10px 0' }}>Код действует 10 минут. Отправь боту:</p>
          <div className="big-num">/link {info.code}</div>
          {info.botUsername && (
            <p style={{ margin: '10px 0' }}>
              <a href={`https://t.me/${info.botUsername}?start=${info.code}`} target="_blank" rel="noreferrer">
                Открыть @{info.botUsername} и привязать автоматически
              </a>
            </p>
          )}
          <button className="btn sm" onClick={refresh}>Я отправил код, проверить</button>
        </>
      ) : (
        <>
          <p className="muted" style={{ margin: '10px 0' }}>Получай заявки на обмен в Telegram и принимай их одной кнопкой.</p>
          <button className="btn sm" onClick={getCode}>Получить код</button>
        </>
      )}
    </div>
  );
}

export default function ProfileTab() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, bio: user.bio });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  async function save(e) {
    e.preventDefault();
    setMsg(''); setError('');
    try {
      const d = await api('/users/me', { method: 'PATCH', body: form });
      setUser(d.user);
      setMsg('Сохранено');
    } catch (err) { setError(err.message); }
  }

  return (
    <>
      <form className="card form" onSubmit={save}>
        <div className="avatar">{user.name[0].toUpperCase()}</div>
        <p className="muted">{user.email}</p>
        <label>Имя<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label>О себе<textarea rows="4" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
        {error && <div className="error">{error}</div>}
        {msg && <div className="ok">{msg}</div>}
        <button className="btn">Сохранить</button>
      </form>
      <TelegramBlock />
    </>
  );
}
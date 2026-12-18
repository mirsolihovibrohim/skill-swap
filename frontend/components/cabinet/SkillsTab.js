'use client';
import { useState } from 'react';
import { useAuth } from '../AuthProvider';
import { api } from '@/lib/api';

const LEVELS = { beginner: 'новичок', intermediate: 'средний', advanced: 'продвинутый' };

function Column({ title, items, onDelete, kind }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {items.length === 0 ? <p className="muted">Пока пусто. Добавь первый навык.</p> : (
        <div className="chips">
          {items.map((s) => (
            <span className={`chip ${kind}`} key={s.id}>
              {s.name} <small>{LEVELS[s.level]}</small>
              <button onClick={() => onDelete(s.id)} aria-label="Удалить">×</button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SkillsTab() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: '', type: 'offer', level: 'intermediate' });
  const [error, setError] = useState('');

  async function run(fn) {
    setError('');
    try { setUser((await fn()).user); } catch (err) { setError(err.message); }
  }
  const add = async (e) => {
    e.preventDefault();
    await run(() => api('/users/me/skills', { method: 'POST', body: form }));
    setForm((f) => ({ ...f, name: '' }));
  };
  const remove = (id) => run(() => api(`/users/me/skills/${id}`, { method: 'DELETE' }));

  return (
    <>
      <form className="card skill-form" onSubmit={add}>
        <input placeholder="Например: Английский, Монтаж видео" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
          <option value="offer">Умею</option>
          <option value="want">Хочу выучить</option>
        </select>
        <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
          {Object.entries(LEVELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button className="btn">Добавить</button>
      </form>
      {error && <div className="error">{error}</div>}
      <div className="grid" style={{ marginTop: 20 }}>
       <Column title="Умею" kind="offer" items={(user.skills || []).filter((s) => s.type === 'offer')} onDelete={remove} />
<Column title="Хочу выучить" kind="want" items={(user.skills || []).filter((s) => s.type === 'want')} onDelete={remove} />
      </div>
    </>
  );
}
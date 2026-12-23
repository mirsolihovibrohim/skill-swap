'use client';
import { useState } from 'react';
import { useAuth } from '../AuthProvider';
import { api } from '@/lib/api';
import { useT } from '@/lib/i18n';

const LEVELS = ['beginner', 'intermediate', 'advanced'];

function Column({ title, items, onDelete, kind }) {
  const { t } = useT();
  return (
    <div className="card">
      <h3>{title}</h3>
      {items.length === 0 ? <p className="muted">{t('skills.empty')}</p> : (
        <div className="chips">
          {items.map((s) => (
            <span className={`chip ${kind}`} key={s.id}>
              {s.name} <small>{t(`lvl.${s.level}`)}</small>
              <button onClick={() => onDelete(s.id)} aria-label={t('skills.delete')}>×</button>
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
  const { t } = useT();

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
        <input placeholder={t('skills.placeholder')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
          <option value="offer">{t('skills.offer')}</option>
          <option value="want">{t('skills.want')}</option>
        </select>
        <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
          {LEVELS.map((v) => <option key={v} value={v}>{t(`lvl.${v}`)}</option>)}
        </select>
        <button className="btn">{t('skills.add')}</button>
      </form>
      {error && <div className="error">{error}</div>}
      <div className="grid" style={{ marginTop: 20 }}>
       <Column title={t('skills.offer')} kind="offer" items={(user.skills || []).filter((s) => s.type === 'offer')} onDelete={remove} />
<Column title={t('skills.want')} kind="want" items={(user.skills || []).filter((s) => s.type === 'want')} onDelete={remove} />
      </div>
    </>
  );
}
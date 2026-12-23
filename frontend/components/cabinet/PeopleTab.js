'use client';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../AuthProvider';
import { api } from '@/lib/api';
import { useT } from '@/lib/i18n';

function RequestForm({ person, onDone }) {
  const { user } = useAuth();
  const { t } = useT();
  const mine = (user.skills || []).filter((s) => s.type === 'offer').map((s) => s.name);
  const theirs = person.skills.filter((s) => s.type === 'offer').map((s) => s.name);
  const [form, setForm] = useState({ offeredSkill: mine[0] || '', wantedSkill: theirs[0] || '', message: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      await api('/swaps', { method: 'POST', body: { toUserId: person.id, ...form } });
      onDone(t('req.sent'));
    } catch (err) { setError(err.message); }
  }

  return (
    <form className="req-form" onSubmit={submit}>
      <label>{t('req.teach')}<input list={`m-${person.id}`} value={form.offeredSkill} onChange={set('offeredSkill')} required /></label>
      <datalist id={`m-${person.id}`}>{mine.map((n) => <option key={n} value={n} />)}</datalist>
      <label>{t('req.learn')}<input list={`t-${person.id}`} value={form.wantedSkill} onChange={set('wantedSkill')} required /></label>
      <datalist id={`t-${person.id}`}>{theirs.map((n) => <option key={n} value={n} />)}</datalist>
      <label>{t('req.message')}<input value={form.message} onChange={set('message')} maxLength={500} placeholder={t('req.placeholder')} /></label>
      {error && <div className="error">{error}</div>}
      <button className="btn sm">{t('req.send')}</button>
    </form>
  );
}

export default function PeopleTab() {
  const { t } = useT();
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      setData(await api(`/users?${new URLSearchParams({ page, q: query })}`));
      setError('');
    } catch (err) { setError(err.message); }
  }, [page, query]);
  useEffect(() => { load(); }, [load]);

  return (
    <>
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search); }}>
        <input placeholder={t('people.search')} value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn">{t('common.find')}</button>
      </form>
      {error && <div className="error">{error}</div>}
      {notice && <div className="ok" style={{ marginBottom: 16 }}>{notice}</div>}
      {!data ? <p className="muted center">{t('common.loading')}</p> : data.users.length === 0 ? (
        <p className="muted center">{t('people.none')}</p>
      ) : (
        <div className="grid">
          {data.users.map((u) => (
            <div className="card person" key={u.id}>
              <div className="avatar sm">{u.name[0].toUpperCase()}</div>
              <h3>{u.name}</h3>
              <p className="muted">{u.bio || t('people.noBio')}</p>
              <div className="chips">
                {u.skills.map((s) => <span key={s.id} className={`chip ${s.type}`}>{s.name}</span>)}
              </div>
              {openId === u.id ? (
                <RequestForm person={u} onDone={(m) => { setOpenId(null); setNotice(m); }} />
              ) : (
                <button className="btn sm" style={{ marginTop: 14 }} onClick={() => { setOpenId(u.id); setNotice(''); }}>{t('people.propose')}</button>
              )}
            </div>
          ))}
        </div>
      )}
      {data && data.pages > 1 && (
        <div className="pager">
          <button className="btn ghost sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>{t('common.back')}</button>
          <span className="muted">{data.page} / {data.pages}</span>
          <button className="btn ghost sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>{t('common.next')}</button>
        </div>
      )}
    </>
  );
}
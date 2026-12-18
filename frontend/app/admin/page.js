'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { api } from '@/lib/api';

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  // Только для админов
  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) router.replace('/');
  }, [user, loading, router]);

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams({ page, search: query });
      setData(await api(`/admin/users?${params}`));
      setStats(await api('/admin/stats'));
      setError('');
    } catch (err) { setError(err.message); }
  }, [page, query]);

  useEffect(() => { if (user?.role === 'admin') load(); }, [user, load]);

  async function change(id, body) {
    try { await api(`/admin/users/${id}`, { method: 'PATCH', body }); load(); }
    catch (err) { setError(err.message); }
  }

  if (loading || user?.role !== 'admin') return <p className="muted center">Загрузка...</p>;

  return (
    <>
      <h1>Админ-панель</h1>
      {stats && (
        <div className="grid stats">
          <div className="card"><div className="big-num">{stats.total}</div><span className="muted">пользователей</span></div>
          <div className="card"><div className="big-num">{stats.blocked}</div><span className="muted">заблокировано</span></div>
          <div className="card"><div className="big-num">{stats.admins}</div><span className="muted">админов</span></div>
        </div>
      )}
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search); }}>
        <input placeholder="Поиск по имени или email" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn">Найти</button>
      </form>
      {error && <div className="error">{error}</div>}
      {!data ? <p className="muted">Загрузка...</p> : data.users.length === 0 ? (
        <p className="muted center">Никого не найдено</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Имя</th><th>Email</th><th>Роль</th><th>Статус</th><th></th></tr></thead>
            <tbody>
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td className="muted">{u.email}</td>
                  <td><span className={`badge ${u.role}`}>{u.role}</span></td>
                  <td><span className={`badge ${u.isBlocked ? 'blocked' : 'active'}`}>{u.isBlocked ? 'заблокирован' : 'активен'}</span></td>
                  <td className="actions">
                    {u.id !== user.id && (
                      <>
                        <button className="btn ghost sm" onClick={() => change(u.id, { isBlocked: !u.isBlocked })}>
                          {u.isBlocked ? 'Разблокировать' : 'Заблокировать'}
                        </button>
                        <button className="btn ghost sm" onClick={() => change(u.id, { role: u.role === 'admin' ? 'user' : 'admin' })}>
                          {u.role === 'admin' ? 'Снять админа' : 'Сделать админом'}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && data.pages > 1 && (
        <div className="pager">
          <button className="btn ghost sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Назад</button>
          <span className="muted">{data.page} / {data.pages}</span>
          <button className="btn ghost sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Вперёд</button>
        </div>
      )}
    </>
  );
}

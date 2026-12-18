'use client';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../AuthProvider';
import { api } from '@/lib/api';
import Chat from './Chat';

const STATUS = { pending: 'ожидает', accepted: 'принята', rejected: 'отклонена' };

export default function SwapsTab() {
  const { user } = useAuth();
  const [swaps, setSwaps] = useState(null);
  const [openChat, setOpenChat] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try { setSwaps((await api('/swaps')).swaps); } catch (err) { setError(err.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function answer(id, status) {
    try { await api(`/swaps/${id}`, { method: 'PATCH', body: { status } }); load(); }
    catch (err) { setError(err.message); }
  }

  if (!swaps) return <p className="muted center">Загрузка...</p>;
  if (swaps.length === 0) return <p className="muted center">Заявок пока нет. Найди человека во вкладке «Найти людей» и предложи обмен.</p>;

  return (
    <div className="swaps">
      {error && <div className="error">{error}</div>}
      {swaps.map((s) => {
        const incoming = s.to.id === user.id;
        const other = incoming ? s.from : s.to;
        // offeredSkill учит отправитель, wantedSkill учит получатель
        const teach = incoming ? s.wantedSkill : s.offeredSkill;
        const learn = incoming ? s.offeredSkill : s.wantedSkill;
        return (
          <div className="card" key={s.id}>
            <div className="swap-head">
              <strong>{incoming ? 'Входящая от' : 'Ваша заявка для'} {other.name}</strong>
              <span className={`badge ${s.status}`}>{STATUS[s.status]}</span>
            </div>
            <p>Ты учишь: <b>{teach}</b> · Тебя учат: <b>{learn}</b></p>
            {s.message && <p className="muted">«{s.message}»</p>}
            <div className="actions" style={{ justifyContent: 'flex-start' }}>
              {incoming && s.status === 'pending' && (
                <>
                  <button className="btn sm" onClick={() => answer(s.id, 'accepted')}>Принять</button>
                  <button className="btn ghost sm" onClick={() => answer(s.id, 'rejected')}>Отклонить</button>
                </>
              )}
              {s.status === 'accepted' && (
                <button className="btn sm" onClick={() => setOpenChat(openChat === s.id ? null : s.id)}>
                  {openChat === s.id ? 'Скрыть чат' : 'Открыть чат'}
                </button>
              )}
            </div>
            {openChat === s.id && <Chat swapId={s.id} myId={user.id} />}
          </div>
        );
      })}
    </div>
  );
}
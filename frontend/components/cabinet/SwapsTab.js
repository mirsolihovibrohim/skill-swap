'use client';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../AuthProvider';
import { api } from '@/lib/api';
import Chat from './Chat';
import { useT } from '@/lib/i18n';

export default function SwapsTab() {
  const { user } = useAuth();
  const { t } = useT();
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

  if (!swaps) return <p className="muted center">{t('common.loading')}</p>;
  if (swaps.length === 0) return <p className="muted center">{t('swaps.empty')}</p>;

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
              <strong>{incoming ? t('swaps.incoming') : t('swaps.outgoing')} {other.name}</strong>
              <span className={`badge ${s.status}`}>{t(`st.${s.status}`)}</span>
            </div>
            <p>{t('swaps.youTeach')} <b>{teach}</b> · {t('swaps.youLearn')} <b>{learn}</b></p>
            {s.message && <p className="muted">«{s.message}»</p>}
            <div className="actions" style={{ justifyContent: 'flex-start' }}>
              {incoming && s.status === 'pending' && (
                <>
                  <button className="btn sm" onClick={() => answer(s.id, 'accepted')}>{t('swaps.accept')}</button>
                  <button className="btn ghost sm" onClick={() => answer(s.id, 'rejected')}>{t('swaps.reject')}</button>
                </>
              )}
              {s.status === 'accepted' && (
                <button className="btn sm" onClick={() => setOpenChat(openChat === s.id ? null : s.id)}>
                  {openChat === s.id ? t('swaps.hideChat') : t('swaps.openChat')}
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
'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { useT } from '@/lib/i18n';

export default function Chat({ swapId, myId }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const box = useRef(null);
  const { t } = useT();

  const load = useCallback(async () => {
    try { setMessages((await api(`/swaps/${swapId}/messages`)).messages); }
    catch (err) { setError(err.message); }
  }, [swapId]);

  // Новые сообщения подтягиваем раз в 5 секунд, но только пока вкладка открыта
  useEffect(() => {
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 5000);
    const onVisible = () => { if (!document.hidden) load(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', onVisible); };
  }, [load]);

  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [messages.length]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setError('');
    try {
      await api(`/swaps/${swapId}/messages`, { method: 'POST', body: { text } });
      setText('');
      load();
    } catch (err) { setError(err.message); }
    finally { setSending(false); }
  }

  return (
    <div className="chat">
      <div className="chat-box" ref={box}>
        {messages.length === 0 && <p className="muted center">{t('chat.empty')}</p>}
        {messages.map((m) => (
          <div key={m.id} className={m.senderId === myId ? 'msg mine' : 'msg'}>{m.text}</div>
        ))}
      </div>
      {error && <div className="error">{error}</div>}
      <form className="chat-form" onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('chat.placeholder')} maxLength={1000} />
        <button className="btn" disabled={sending}>{sending ? '...' : t('chat.send')}</button>
      </form>
    </div>
  );
}
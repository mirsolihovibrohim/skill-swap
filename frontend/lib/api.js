import { translateServer } from './i18n';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

// Access-токен живёт только в памяти (не в localStorage): так его не украсть через XSS
let accessToken = null;
export const setToken = (t) => { accessToken = t; };

async function send(path, opts = {}) {
  const res = await fetch(API + path, {
    method: opts.method || 'GET',
    credentials: 'include', // нужно, чтобы браузер отправлял refresh-cookie
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

export async function api(path, opts) {
  let { res, data } = await send(path, opts);
  // Access-токен истёк: тихо обновляем его и повторяем запрос
  if (res.status === 401 && accessToken) {
    const r = await send('/auth/refresh', { method: 'POST' });
    if (r.res.ok) {
      setToken(r.data.accessToken);
      ({ res, data } = await send(path, opts));
    }
  }
  if (!res.ok) {
    const raw = data.message || (res.status >= 500 || res.status === 404 ? 'Сервер недоступен, попробуйте через минуту' : 'Ошибка запроса');
    const err = new Error(translateServer(raw));
    err.details = Array.isArray(data.details)
      ? data.details.map((d) => ({ ...d, message: translateServer(d.message) }))
      : data.details;
    throw err;
  }
  return data;
}

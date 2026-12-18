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
    const err = new Error(data.message || 'Ошибка запроса');
    err.details = data.details;
    throw err;
  }
  return data;
}

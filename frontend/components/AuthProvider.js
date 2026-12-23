'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { api, setToken } from '@/lib/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // При загрузке страницы пробуем восстановить сессию по refresh-cookie
  useEffect(() => {
    api('/auth/refresh', { method: 'POST' })
      .then((d) => { setToken(d.accessToken); setUser(d.user); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const authenticate = async (path, body) => {
    const d = await api(path, { method: 'POST', body });
    setToken(d.accessToken);
    setUser(d.user);
  };

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user, setUser, loading, logout,
      login: (b) => authenticate('/auth/login', b),
      verify: (b) => authenticate('/auth/verify-email', b),
      resetPassword: (b) => authenticate('/auth/reset-password', b),
      changePassword: (b) => authenticate('/auth/change-password', b),
      // регистрация только отправляет код, пользователь входит после подтверждения
      // если подтверждение почты выключено, сервер сразу возвращает токен
      register: async (b) => {
        const d = await api('/auth/register', { method: 'POST', body: b });
        if (d.accessToken) { setToken(d.accessToken); setUser(d.user); }
        return d;
      },
    }}>
      {children}
    </AuthContext.Provider>
  );
}
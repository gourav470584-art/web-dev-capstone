import { createContext, useContext, useState } from 'react';
import { api } from './api.js';

const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));

  const save = d => {
    localStorage.setItem('access', d.accessToken);
    localStorage.setItem('refresh', d.refreshToken);
    localStorage.setItem('user', JSON.stringify(d.user));
    setUser(d.user);
    return d.user;
  };
  const login = async (email, password) => save(await api('/auth/login', { method: 'POST', body: { email, password } }));
  const register = async form => save(await api('/auth/register', { method: 'POST', body: form }));
  const logout = async () => {
    try { await api('/auth/logout', { method: 'POST', body: { refreshToken: localStorage.getItem('refresh') } }); } catch {}
    localStorage.clear();
    setUser(null);
  };

  return <Ctx.Provider value={{ user, login, register, logout }}>{children}</Ctx.Provider>;
}

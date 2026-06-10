import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('st_jwt');
    if (!token) { setLoading(false); return; }
    try {
      const [rU, rP] = await Promise.all([api.getMe(), api.getBalance()]);
      if (rU.ok) {
        const u = await rU.json();
        setUser(u);
      } else {
        localStorage.removeItem('st_jwt');
      }
      if (rP.ok) {
        const p = await rP.json();
        setPoints(p.balance ?? p.Balance ?? p.points ?? p.Points ?? 0);
      }
    } catch {
      localStorage.removeItem('st_jwt');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  const login = async (email, password) => {
    const res = await api.login(email, password);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || data.Error || data.message || data.Message || data.title || 'Login failed');
    const token = data.token || data.Token || data.accessToken || '';
    if (token) localStorage.setItem('st_jwt', token);
    await loadUser();
    return data;
  };

  const register = async (formData) => {
    const res = await api.register(formData);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = data.error || data.Error || data.message || data.Message || data.title ||
        (data.errors ? Object.values(data.errors).flat().join(' ') : 'Registration failed');
      throw new Error(err);
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('st_jwt');
    setUser(null);
    setPoints(0);
  };

  return (
    <AuthContext.Provider value={{ user, points, loading, login, register, logout, reload: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

import { createContext, useContext, useEffect, useState } from 'react';
import { getMe } from '../api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('meal_admin_user');
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch {
      localStorage.removeItem('meal_admin_user');
      localStorage.removeItem('meal_admin_token');
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('meal_admin_token'));
  const [loading, setLoading] = useState(true);

  function login(tokenValue, userData) {
    localStorage.setItem('meal_admin_token', tokenValue);
    localStorage.setItem('meal_admin_user', JSON.stringify(userData));
    setToken(tokenValue);
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem('meal_admin_token');
    localStorage.removeItem('meal_admin_user');
    setToken(null);
    setUser(null);
  }

  useEffect(() => {
    if (token) {
      // Verify token is still valid
      getMe()
        .then((res) => setUser(res.data.user))
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

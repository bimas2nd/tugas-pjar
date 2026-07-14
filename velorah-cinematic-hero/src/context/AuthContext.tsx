import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import api from '../api/client';

interface User {
  email: string;
  fullName: string;
}

export interface LoginResult {
  success: boolean;
  message: string;
  token?: string;
  email?: string;
  fullName?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string, fullName?: string) => Promise<LoginResult>;
  verifyOtp: (email: string, code: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('biams_token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }
    api.get('/auth/me')
      .then((res) => {
        if (res.data.success) {
          setUser({ email: res.data.email, fullName: res.data.fullName });
        }
      })
      .catch(() => {
        localStorage.removeItem('biams_token');
        setToken(null);
      })
      .finally(() => setIsLoading(false));
  }, [token]);

  const login = async (email: string, password: string, fullName?: string) => {
    const res = await api.post('/auth/login', { email, password, fullName });
    if (res.data.token) {
      localStorage.setItem('biams_token', res.data.token);
      setToken(res.data.token);
      setUser({ email: res.data.email, fullName: res.data.fullName });
    }
    return {
      success: res.data.success,
      message: res.data.message,
      token: res.data.token,
      email: res.data.email,
      fullName: res.data.fullName,
    };
  };

  const verifyOtp = async (email: string, code: string) => {
    const res = await api.post('/auth/otp', { email, code });
    if (res.data.success && res.data.token) {
      localStorage.setItem('biams_token', res.data.token);
      setToken(res.data.token);
      setUser({ email: res.data.email, fullName: res.data.fullName });
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('biams_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, verifyOtp, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

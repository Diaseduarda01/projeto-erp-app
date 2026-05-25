import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { authApi, type LoginResponse } from '@/lib/api';

interface AuthUser {
  id: string;
  nome: string;
  email: string;
}

interface EmpresaItem {
  id: string;
  nome: string;
  papel: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  empresa: EmpresaItem | null;
  empresas: EmpresaItem[];
  superAdmin: boolean;
  isAuthenticated: boolean;
  login: (email: string, senha: string) => Promise<LoginResponse>;
  loginComPayload: (payload: LoginResponse) => void;
  trocarEmpresa: (empresaId: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadFromStorage() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null') as AuthUser | null;
    const empresa = JSON.parse(localStorage.getItem('empresaAtual') || 'null') as EmpresaItem | null;
    const empresas = JSON.parse(localStorage.getItem('empresas') || '[]') as EmpresaItem[];
    const superAdmin = localStorage.getItem('superAdmin') === 'true';
    return { user, empresa, empresas, superAdmin };
  } catch {
    return { user: null, empresa: null, empresas: [], superAdmin: false };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const stored = loadFromStorage();
  const [user, setUser] = useState<AuthUser | null>(stored.user);
  const [empresa, setEmpresa] = useState<EmpresaItem | null>(stored.empresa);
  const [empresas, setEmpresas] = useState<EmpresaItem[]>(stored.empresas);
  const [superAdmin, setSuperAdmin] = useState<boolean>(stored.superAdmin);

  const persistLogin = useCallback((data: LoginResponse) => {
    localStorage.setItem('accessToken', data.accessToken);
    if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.funcionario));

    if (data.superAdmin) {
      localStorage.setItem('superAdmin', 'true');
      localStorage.removeItem('empresaAtual');
      localStorage.setItem('empresas', '[]');
      setUser(data.funcionario);
      setEmpresa(null);
      setEmpresas([]);
      setSuperAdmin(true);
    } else {
      localStorage.removeItem('superAdmin');
      localStorage.setItem('empresaAtual', JSON.stringify(data.empresaAtual));
      localStorage.setItem('empresas', JSON.stringify(data.empresas ?? []));
      setUser(data.funcionario);
      setEmpresa(data.empresaAtual ?? null);
      setEmpresas(data.empresas ?? []);
      setSuperAdmin(false);
    }
  }, []);

  const login = useCallback(async (email: string, senha: string) => {
    const data = await authApi.login(email, senha);
    persistLogin(data);
    return data;
  }, [persistLogin]);

  const loginComPayload = useCallback((data: LoginResponse) => {
    persistLogin(data);
  }, [persistLogin]);

  const trocarEmpresa = useCallback(async (empresaId: string) => {
    const data = await authApi.trocarEmpresa(empresaId);
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('empresaAtual', JSON.stringify(data.empresaAtual));
    setEmpresa(data.empresaAtual);
  }, []);

  const logout = useCallback(() => {
    const refreshToken = localStorage.getItem('refreshToken') || '';
    if (refreshToken) authApi.logout(refreshToken).catch(() => {});
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('empresaAtual');
    localStorage.removeItem('empresas');
    localStorage.removeItem('superAdmin');
    setUser(null);
    setEmpresa(null);
    setEmpresas([]);
    setSuperAdmin(false);
  }, []);

  return (
    <AuthContext.Provider value={{ user, empresa, empresas, superAdmin, isAuthenticated: !!user, login, loginComPayload, trocarEmpresa, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

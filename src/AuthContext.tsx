import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

import { AuthContext } from './auth-context';
import { clearTokens, getAccessToken, storeLoginTokens, type User } from './services/api';
import {
  getCurrentUser,
  googleLoginRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
  updateUserName,
} from './services/authService';

export function AuthProvider({ children }: { children: ReactNode }): ReactElement {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => Boolean(getAccessToken()));

  useEffect(() => {
    const handleExpiredSession = () => setUser(null);
    window.addEventListener('auth:expired', handleExpiredSession);
    if (!getAccessToken()) {
      return () => window.removeEventListener('auth:expired', handleExpiredSession);
    }

    getCurrentUser()
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => {
        clearTokens();
        setUser(null);
      })
      .finally(() => setLoading(false));
    return () => window.removeEventListener('auth:expired', handleExpiredSession);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginRequest(email, password);
    storeLoginTokens(result.tokens);
    setUser(result.user);
  }, []);

  const loginWithGoogle = useCallback(async (idToken: string) => {
    const result = await googleLoginRequest(idToken);
    storeLoginTokens(result.tokens);
    setUser(result.user);
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      await registerRequest(name, email, password);
      await login(email, password);
    },
    [login],
  );

  const logout = useCallback(async () => {
    try {
      if (getAccessToken()) await logoutRequest();
    } finally {
      clearTokens();
      setUser(null);
    }
  }, []);

  const updateName = useCallback(async (name: string) => {
    const result = await updateUserName(name);
    setUser(result.user);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, loginWithGoogle, register, logout, updateName }),
    [user, loading, login, loginWithGoogle, register, logout, updateName],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

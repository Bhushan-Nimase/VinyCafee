import { useCallback, useEffect, useState } from 'react';
import { clearAuth, loadAuth, onAuthExpired } from '../api/client';
import { login, register } from '../api/auth';

export function useAuth() {
  const [user, setUser] = useState(() => loadAuth());

  // The API said our token is no longer valid.
  useEffect(() => onAuthExpired(() => setUser(null)), []);

  const signIn = useCallback(async (email, password) => {
    const next = await login(email, password);
    setUser(next);
    return next;
  }, []);

  const signUp = useCallback(async (fullName, email, password) => {
    const next = await register(fullName, email, password);
    setUser(next);
    return next;
  }, []);

  const signOut = useCallback(() => {
    clearAuth();
    setUser(null);
  }, []);

  return { user, signIn, signUp, signOut };
}

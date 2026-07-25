import { createContext, useEffect, useMemo, useState, useCallback } from 'react';
import { authApi } from '../services/authApi';
import { profileApi } from '../services/profileApi';
import { storage } from '../utils/storage';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [initializing, setInitializing] = useState(true);

  // Restore session on first load
  useEffect(() => {
    const session = storage.get('session');
    if (session?.token) {
      authApi
        .fetchCurrentUser(session.token)
        .then((fetchedUser) => {
          setUser(fetchedUser);
          setToken(session.token);
        })
        .catch(() => {
          storage.remove('session');
        })
        .finally(() => setInitializing(false));
    } else {
      setInitializing(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const { token: newToken, user: loggedInUser } = await authApi.login(email, password);
    storage.set('session', { token: newToken, userId: loggedInUser.id });
    setToken(newToken);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const logout = useCallback(() => {
    storage.remove('session');
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback(async (updates) => {
    const updated = await profileApi.updateProfile(user.id, updates, token);
    setUser(updated);
    return updated;
  }, [user, token]);

  const changePassword = useCallback(
    async (currentPassword, newPassword) => {
      return authApi.changePassword(user.id, currentPassword, newPassword, token);
    },
    [user, token]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      initializing,
      login,
      logout,
      updateUser,
      changePassword,
    }),
    [user, token, initializing, login, logout, updateUser, changePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

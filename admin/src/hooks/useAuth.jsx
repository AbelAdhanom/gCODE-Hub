import { useState, useEffect, useContext, createContext } from 'react';
import { authApi } from '../services/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      if (!authApi.getToken()) {
        setLoading(false);
        return;
      }

      try {
        const restoredUser = await authApi.getMe();
        if (restoredUser.role === 'admin' || restoredUser.role === 'staff') {
          if (active) setUser(restoredUser);
        } else {
          await authApi.logout();
        }
      } catch {
        await authApi.logout();
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreSession();
    return () => { active = false; };
  }, []);

  const login = async (email, password) => {
    const response = await authApi.login(email, password);
    if (response.user.role !== 'admin' && response.user.role !== 'staff') {
      await authApi.logout();
      throw new Error('Admin access required.');
    }
    setUser(response.user);
    return response;
  };

  const loginWithGoogle = async (credential) => {
    const response = await authApi.loginWithGoogle(credential);
    if (response.user.role !== 'admin' && response.user.role !== 'staff') {
      await authApi.logout();
      throw new Error('This Google account is not authorized for the admin portal.');
    }
    setUser(response.user);
    return response;
  };

  const register = async (userData) => authApi.register(userData);

  const registerWithGoogle = async (profile) => loginWithGoogle(profile.credential);

  const updateAdminCredentials = async (credentials) => {
    const response = await authApi.updateAdminCredentials(credentials);
    setUser(authApi.getCurrentUser());
    return response;
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user, loading, login, loginWithGoogle, register, registerWithGoogle, logout, updateAdminCredentials,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin' || user?.role === 'staff',
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

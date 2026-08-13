import { useState, useEffect, useContext, createContext } from 'react';
import { authApi } from '../services/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(authApi.getCurrentUser());
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const response = await authApi.login(email, password);
    setUser(response.user);
    return response;
  };

  const register = async (userData) => authApi.register(userData);

  const loginWithGoogle = async (profile) => {
    const response = await authApi.loginWithGoogle(profile);
    setUser(response.user);
    return response;
  };

  const registerWithGoogle = async (profile) => authApi.registerWithGoogle(profile);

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
      isAdmin: user?.role === 'admin',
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

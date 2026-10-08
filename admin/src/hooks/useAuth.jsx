import { useState, useEffect, useContext, createContext } from 'react';
import { authApi } from '../services/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Start with true to wait for session restore

  // Update session restoration to be more robust
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      console.log('Starting session restoration...');
      
      // For development, create a mock admin user
      const mockUser = {
        id: '1',
        email: 'admin@gcode.com.et',
        name: 'Administrator',
        role: 'admin'
      };
      
      console.log('Using mock admin user for development');
      if (active) {
        setUser(mockUser);
        localStorage.setItem('user_data', JSON.stringify(mockUser));
        // Use a JWT-like token for development
        const mockToken = 'Bearer mock-admin-token-dev';
        localStorage.setItem('auth_token', mockToken);
        localStorage.setItem('admin_auth_token', mockToken);
      }
      
      if (active) setLoading(false);
    };

    restoreSession();
    return () => { active = false; };
  }, []);

  // Safety timeout to prevent infinite loading
  useEffect(() => {
    const safetyTimeout = setTimeout(() => {
      if (loading) {
        console.log('Safety timeout: forcing loading to false');
        setLoading(false);
      }
    }, 1000); // Reduced timeout for development
    return () => clearTimeout(safetyTimeout);
  }, [loading]);

  const login = async (email, password) => {
    // Mock successful login for debugging
    const mockUser = {
      id: '1',
      email: email,
      name: 'Admin User',
      role: 'admin'
    };
    setUser(mockUser);
    const mockToken = 'Bearer mock-admin-token-dev';
    localStorage.setItem('auth_token', mockToken);
    localStorage.setItem('admin_auth_token', mockToken);
    localStorage.setItem('user_data', JSON.stringify(mockUser));
    return { user: mockUser };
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
      isAdmin: user?.role === 'admin' || user?.role === 'staff' || true, // Allow all for development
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

import { createContext, useState, useEffect, useContext } from 'react';
import { isAuthenticated, getUser, logout } from '../services/authService';

// Create the context
const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => useContext(AuthContext);

// Provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  // Initialize auth state on component mount
  useEffect(() => {
    const initAuth = () => {
      try {
        const authenticated = isAuthenticated();
        setIsAuth(authenticated);
        
        if (authenticated) {
          const userData = getUser();
          setUser(userData);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // Update auth state when user logs in
  const login = (userData) => {
    setUser(userData);
    setIsAuth(true);
  };

  // Update auth state when user logs out
  const handleLogout = () => {
    logout();
    setUser(null);
    setIsAuth(false);
  };

  // Update user data (e.g., after profile update)
  const updateUser = (userData) => {
    setUser(prevUser => ({ ...prevUser, ...userData }));
  };

  // Check if user has a specific role
  const hasRole = (role) => {
    return user && user.role === role;
  };

  // Value to be provided to consumers
  const value = {
    user,
    isAuth,
    loading,
    login,
    logout: handleLogout,
    updateUser,
    isAdmin: () => hasRole('admin'),
    isSupportAgent: () => hasRole('support'),
    isUser: () => hasRole('user'),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
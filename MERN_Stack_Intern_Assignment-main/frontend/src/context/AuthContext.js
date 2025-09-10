import React, { createContext, useContext, useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  getCurrentUser, 
  updateActivity, 
  forceLogout 
} from '../redux/slices/authSlice';

/**
 * Authentication Context
 * Provides authentication state and methods throughout the app
 * Works in conjunction with Redux store for state management
 */

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    lastActivity,
  } = useSelector((state) => state.auth);

  // Session timeout configuration (30 minutes)
  const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes in milliseconds
  const ACTIVITY_CHECK_INTERVAL = 60 * 1000; // Check every minute

  /**
   * Check if current session is valid
   */
  const isSessionValid = useCallback(() => {
    if (!token || !lastActivity) return false;
    
    const now = Date.now();
    const timeSinceLastActivity = now - lastActivity;
    
    return timeSinceLastActivity < SESSION_TIMEOUT;
  }, [token, lastActivity, SESSION_TIMEOUT]);

  /**
   * Update user activity timestamp
   */
  const updateUserActivity = useCallback(() => {
    if (isAuthenticated) {
      dispatch(updateActivity());
    }
  }, [dispatch, isAuthenticated]);

  /**
   * Check for session timeout
   */
  const checkSessionTimeout = useCallback(() => {
    if (isAuthenticated && !isSessionValid()) {
      console.log('🕐 Session expired due to inactivity');
      dispatch(forceLogout());
    }
  }, [dispatch, isAuthenticated, isSessionValid]);

  /**
   * Initialize user session on app start
   */
  const initializeSession = useCallback(async () => {
    if (token && !user) {
      try {
        await dispatch(getCurrentUser()).unwrap();
      } catch (error) {
        console.error('Failed to initialize session:', error);
        // Token might be invalid, let the interceptor handle it
      }
    }
  }, [dispatch, token, user]);

  /**
   * Get user role
   */
  const getUserRole = useCallback(() => {
    return user?.role || null;
  }, [user]);

  /**
   * Check if user has specific role
   */
  const hasRole = useCallback((role) => {
    return user?.role === role;
  }, [user]);

  /**
   * Check if user is admin
   */
  const isAdmin = useCallback(() => {
    return user?.role === 'admin';
  }, [user]);

  /**
   * Check if user is student
   */
  const isStudent = useCallback(() => {
    return user?.role === 'student';
  }, [user]);

  /**
   * Check if user email is verified
   */
  const isEmailVerified = useCallback(() => {
    return user?.isVerified === true;
  }, [user]);

  /**
   * Get user display name
   */
  const getUserDisplayName = useCallback(() => {
    return user?.name || 'User';
  }, [user]);

  /**
   * Get user initials for avatar
   */
  const getUserInitials = useCallback(() => {
    if (!user?.name) return 'U';
    
    const names = user.name.split(' ');
    if (names.length >= 2) {
      return `${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase();
    }
    return user.name.charAt(0).toUpperCase();
  }, [user]);

  /**
   * Check if user can access admin features
   */
  const canAccessAdmin = useCallback(() => {
    return isAuthenticated && isAdmin() && isEmailVerified();
  }, [isAuthenticated, isAdmin, isEmailVerified]);

  /**
   * Check if user can access student features
   */
  const canAccessStudent = useCallback(() => {
    return isAuthenticated && isStudent() && isEmailVerified();
  }, [isAuthenticated, isStudent, isEmailVerified]);

  /**
   * Get dashboard route based on user role
   */
  const getDashboardRoute = useCallback(() => {
    if (!isAuthenticated || !user) return '/login';
    
    switch (user.role) {
      case 'admin':
        return '/admin/dashboard';
      case 'student':
        return '/student/dashboard';
      default:
        return '/login';
    }
  }, [isAuthenticated, user]);

  // Initialize session on mount
  useEffect(() => {
    initializeSession();
  }, [initializeSession]);

  // Set up activity tracking
  useEffect(() => {
    if (!isAuthenticated) return;

    // Activity events to track
    const activityEvents = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click',
    ];

    // Throttle activity updates (max once per minute)
    let lastActivityUpdate = 0;
    const ACTIVITY_THROTTLE = 60 * 1000; // 1 minute

    const handleActivity = () => {
      const now = Date.now();
      if (now - lastActivityUpdate > ACTIVITY_THROTTLE) {
        updateUserActivity();
        lastActivityUpdate = now;
      }
    };

    // Add event listeners
    activityEvents.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });

    // Cleanup
    return () => {
      activityEvents.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
      });
    };
  }, [isAuthenticated, updateUserActivity]);

  // Set up session timeout checking
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(checkSessionTimeout, ACTIVITY_CHECK_INTERVAL);

    return () => {
      clearInterval(interval);
    };
  }, [isAuthenticated, checkSessionTimeout, ACTIVITY_CHECK_INTERVAL]);

  // Handle browser tab visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isAuthenticated) {
        // Check session when tab becomes visible
        if (!isSessionValid()) {
          dispatch(forceLogout());
        } else {
          updateUserActivity();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [dispatch, isAuthenticated, isSessionValid, updateUserActivity]);

  // Context value
  const value = {
    // State
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    lastActivity,
    
    // Methods
    getUserRole,
    hasRole,
    isAdmin,
    isStudent,
    isEmailVerified,
    getUserDisplayName,
    getUserInitials,
    canAccessAdmin,
    canAccessStudent,
    getDashboardRoute,
    updateUserActivity,
    isSessionValid,
    
    // Constants
    SESSION_TIMEOUT,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
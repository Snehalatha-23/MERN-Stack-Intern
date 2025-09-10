import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import studentReducer from './slices/studentSlice';

/**
 * Redux store configuration using Redux Toolkit
 * 
 * Features:
 * - Pre-configured with good defaults
 * - Redux DevTools Extension enabled
 * - Serializable state invariant middleware
 * - Immutability middleware
 */

const store = configureStore({
  reducer: {
    auth: authReducer,
    students: studentReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // Enable additional checks for better development experience
      serializableCheck: {
        // Ignore these action types for serializable check
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
        // Ignore these field paths in all actions
        ignoredActionsPaths: ['meta.arg', 'payload.timestamp'],
        // Ignore these paths in the state
        ignoredPaths: ['auth.lastActivity'],
      },
      // Enable immutability checks in development
      immutableCheck: {
        warnAfter: 128,
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export default store;
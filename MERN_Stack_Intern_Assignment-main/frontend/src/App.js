import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Container, Spinner } from 'react-bootstrap';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppNavbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy load components for better performance
const Login = lazy(() => import('./pages/Auth/Login'));
//const Signup = lazy(() => import('./pages/Auth/Signup'));
//const Login = lazy(() => import('./pages/Auth/Login'));
const Signup = lazy(() => import('./pages/Auth/Signup'));
const ForgotPassword = lazy(() => import('./pages/Auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/Auth/ResetPassword'));
const EmailVerification = lazy(() => import('./pages/Auth/EmailVerification'));
const ResendVerification = lazy(() => import('./pages/Auth/ResendVerification'));
const ChangePassword = lazy(() => import('./pages/Auth/ChangePassword'));

// Admin components (to be created)
const AdminDashboard = lazy(() => import('./pages/Admin/Dashboard'));
const StudentList = lazy(() => import('./pages/Admin/StudentList'));
const StudentForm = lazy(() => import('./pages/Admin/StudentForm'));
const Analytics = lazy(() => import('./pages/Admin/Analytics'));

// Student components (to be created)
const StudentDashboard = lazy(() => import('./pages/Student/Dashboard'));
const EditProfile = lazy(() => import('./pages/Student/EditProfile'));

// Other components
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const NotFound = lazy(() => import('./pages/NotFound'));

/**
 * Loading Component
 * Displayed while lazy components are loading
 */
const LoadingSpinner = () => (
  <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
    <div className="text-center">
      <Spinner animation="border" role="status" className="mb-3">
        <span className="visually-hidden">Loading...</span>
      </Spinner>
      <p className="text-muted">Loading...</p>
    </div>
  </Container>
);

/**
 * Main App Component
 * Handles routing and authentication context
 */
function App() {
  return (
    <AuthProvider>
      <div className="App">
        {/* Navigation */}
        <AppNavbar />
        
        {/* Main Content */}
        <main style={{ paddingTop: '80px', minHeight: '100vh' }}>
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              {/* Public Routes */}
              <Route 
                path="/" 
                element={
                  <ProtectedRoute requireAuth={false}>
                    <Home />
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path="/about" 
                element={
                  <ProtectedRoute requireAuth={false}>
                    <About />
                  </ProtectedRoute>
                } 
              />
              
              {/* Authentication Routes */}
              <Route 
                path="/login" 
                element={
                  <ProtectedRoute requireAuth={false}>
                    <Login />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/signup" 
                element={
                  <ProtectedRoute requireAuth={false}>
                    <Signup />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/forgot-password" 
                element={
                  <ProtectedRoute requireAuth={false}>
                    <ForgotPassword />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/reset-password/:token" 
                element={
                  <ProtectedRoute requireAuth={false}>
                    <ResetPassword />
                  </ProtectedRoute>
                } 
              />
              
              {/* Email Verification Routes */}
              <Route 
                path="/verify-email/:token" 
                element={
                  <ProtectedRoute requireAuth={false}>
                    <EmailVerification />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/resend-verification" 
                element={
                  <ProtectedRoute requireAuth={false}>
                    <ResendVerification />
                  </ProtectedRoute>
                } 
              />

              {/* Admin Routes */}
              <Route 
                path="/admin/dashboard" 
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/students" 
                element={
                  <ProtectedRoute requiredRole="admin">
                    <StudentList />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/students/new" 
                element={
                  <ProtectedRoute requiredRole="admin">
                    <StudentForm />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/students/edit/:id" 
                element={
                  <ProtectedRoute requiredRole="admin">
                    <StudentForm />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/analytics" 
                element={
                  <ProtectedRoute requiredRole="admin">
                    <Analytics />
                  </ProtectedRoute>
                } 
              />

              {/* Student Routes */}
              <Route 
                path="/student/dashboard" 
                element={
                  <ProtectedRoute requiredRole="student">
                    <StudentDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/student/profile" 
                element={
                  <ProtectedRoute requiredRole="student">
                    <EditProfile />
                  </ProtectedRoute>
                } 
              />

              {/* User Profile Routes */}
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/settings" 
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/change-password" 
                element={
                  <ProtectedRoute>
                    <ChangePassword />
                  </ProtectedRoute>
                } 
              />

              {/* Dashboard Redirect - Redirects to role-specific dashboard */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <DashboardRedirect />
                  </ProtectedRoute>
                } 
              />

              {/* 404 Not Found */}
              <Route path="/404" element={<NotFound />} />
              
              {/* Catch all route - redirect to 404 */}
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </AuthProvider>
  );
}

/**
 * Dashboard Redirect Component
 * Redirects users to their role-specific dashboard
 */
const DashboardRedirect = () => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  switch (user.role) {
    case 'admin':
      return <Navigate to="/admin/dashboard" replace />;
    case 'student':
      return <Navigate to="/student/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

export default App;
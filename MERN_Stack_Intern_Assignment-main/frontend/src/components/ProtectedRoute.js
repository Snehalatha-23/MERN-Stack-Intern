import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner, Container, Alert } from 'react-bootstrap';

/**
 * ProtectedRoute Component
 * Protects routes based on authentication and role requirements
 */

const ProtectedRoute = ({ 
  children, 
  requiredRole = null, 
  requireAuth = true,
  requireVerification = true 
}) => {
  const { 
    isAuthenticated, 
    isLoading, 
    user, 
    isEmailVerified,
    getDashboardRoute 
  } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p className="text-muted">Checking authentication...</p>
        </div>
      </Container>
    );
  }

  // If authentication is required but user is not authenticated
  if (requireAuth && !isAuthenticated) {
    return (
      <Navigate 
        to="/login" 
        state={{ from: location }}
        replace 
      />
    );
  }

  // If user is authenticated but email verification is required and not verified
  if (
    requireAuth && 
    isAuthenticated && 
    requireVerification && 
    !isEmailVerified() &&
    user?.role !== 'admin' // Admin might not need verification
  ) {
    return (
      <Container className="mt-5">
        <Alert variant="warning" className="text-center">
          <Alert.Heading>
            <i className="fas fa-envelope-circle-check fa-2x mb-3 d-block"></i>
            Email Verification Required
          </Alert.Heading>
          <p className="mb-3">
            Please verify your email address to access this page. 
            Check your inbox for a verification link.
          </p>
          <div className="d-flex gap-2 justify-content-center">
            <button 
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              <i className="fas fa-refresh me-2"></i>
              Refresh Page
            </button>
            <button 
              className="btn btn-outline-secondary"
              onClick={() => {
                // Could dispatch resend verification action here
                window.location.href = '/resend-verification';
              }}
            >
              <i className="fas fa-paper-plane me-2"></i>
              Resend Email
            </button>
          </div>
        </Alert>
      </Container>
    );
  }

  // If a specific role is required but user doesn't have it
  if (requiredRole && user?.role !== requiredRole) {
    return (
      <Container className="mt-5">
        <Alert variant="danger" className="text-center">
          <Alert.Heading>
            <i className="fas fa-ban fa-2x mb-3 d-block"></i>
            Access Denied
          </Alert.Heading>
          <p className="mb-3">
            You don't have permission to access this page.
            {requiredRole && (
              <>
                <br />
                <small className="text-muted">
                  Required role: <strong>{requiredRole}</strong> | Your role: <strong>{user?.role || 'None'}</strong>
                </small>
              </>
            )}
          </p>
          <button 
            className="btn btn-primary"
            onClick={() => window.location.href = getDashboardRoute()}
          >
            <i className="fas fa-home me-2"></i>
            Go to Dashboard
          </button>
        </Alert>
      </Container>
    );
  }

  // If user is not authenticated but accessing a public route
  if (!requireAuth && !isAuthenticated) {
    return children;
  }

  // All checks passed, render the protected content
  return children;
};

export default ProtectedRoute;
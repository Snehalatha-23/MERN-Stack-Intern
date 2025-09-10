import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { loginUser, clearError } from '../../redux/slices/authSlice';
import { useAuth } from '../../context/AuthContext';

/**
 * Login Page Component
 * Handles user authentication with email and password
 */

// Validation schema
const loginSchema = Yup.object().shape({
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, getDashboardRoute } = useAuth();
  
  const { isLoading, error } = useSelector((state) => state.auth);
  
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Get redirect URL from location state or default to dashboard
  const from = location.state?.from?.pathname || null;

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const redirectTo = from || getDashboardRoute();
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, from, getDashboardRoute]);

  // Clear any existing errors when component mounts
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Handle form submission
  const handleSubmit = async (values, { setSubmitting, setFieldError }) => {
    try {
      await dispatch(loginUser(values)).unwrap();
      
      // Login successful - redirect to dashboard or intended page
      const redirectTo = from || getDashboardRoute();
      navigate(redirectTo, { replace: true });
      
    } catch (error) {
      // Handle specific error cases
      if (error.includes('verify')) {
        setFieldError('email', 'Please verify your email before logging in');
      } else if (error.includes('password') || error.includes('email')) {
        setFieldError('password', 'Invalid email or password');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Handle demo login
  const handleDemoLogin = async (email, password) => {
    try {
      const result = await dispatch(loginUser({ email, password })).unwrap();
      
      // Login successful - redirect to dashboard or intended page
      const redirectTo = from || getDashboardRoute();
      navigate(redirectTo, { replace: true });
      
    } catch (error) {
      console.error('Demo login error:', error);
    }
  };

  return (
    <>
      <Helmet>
        <title>Login | {process.env.REACT_APP_NAME}</title>
        <meta name="description" content="Login to your MERN Intern Assignment account" />
      </Helmet>

      <div className="auth-container">
        <Container>
          <Row className="justify-content-center">
            <Col md={6} lg={5} xl={4}>
              <Card className="auth-card">
                <Card.Body>
                  {/* Logo and Title */}
                  <div className="auth-logo">
                    <div className="text-center mb-4">
                      <i className="fas fa-graduation-cap fa-3x text-primary mb-3"></i>
                      <h1 className="h3 fw-bold">Welcome Back</h1>
                      <p className="text-muted">Sign in to your account</p>
                    </div>
                  </div>

                  {/* Login Form */}
                  <Formik
                    initialValues={{
                      email: '',
                      password: '',
                    }}
                    validationSchema={loginSchema}
                    onSubmit={handleSubmit}
                  >
                    {({
                      values,
                      errors,
                      touched,
                      handleChange,
                      handleBlur,
                      handleSubmit: formikHandleSubmit,
                      isSubmitting,
                      setFieldValue,
                      submitForm
                    }) => (
                      <Form onSubmit={formikHandleSubmit} noValidate>
                        {/* Global Error Alert */}
                        {error && (
                          <Alert variant="danger" className="mb-3">
                            <i className="fas fa-exclamation-triangle me-2"></i>
                            {error}
                          </Alert>
                        )
                        }

                        {/* Email Field */}
                        <div className="mb-3">
                          <Form.Floating>
                            <Form.Control
                              type="email"
                              name="email"
                              placeholder="Enter your email"
                              value={values.email}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              isInvalid={!!(errors.email && touched.email)}
                              disabled={isSubmitting || isLoading}
                              autoComplete="email"
                            />
                            <label htmlFor="email">Email Address</label>
                            <Form.Control.Feedback type="invalid">
                              {errors.email}
                            </Form.Control.Feedback>
                          </Form.Floating>
                        </div>

                        {/* Password Field */}
                        <div className="mb-3">
                          <Form.Floating>
                            <Form.Control
                              type={showPassword ? 'text' : 'password'}
                              name="password"
                              placeholder="Enter your password"
                              value={values.password}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              isInvalid={!!(errors.password && touched.password)}
                              disabled={isSubmitting || isLoading}
                              autoComplete="current-password"
                            />
                            <label htmlFor="password">Password</label>
                            <Form.Control.Feedback type="invalid">
                              {errors.password}
                            </Form.Control.Feedback>
                          </Form.Floating>
                          
                          {/* Show/Hide Password Button */}
                          <Button
                            variant="link"
                            size="sm"
                            className="position-absolute top-50 end-0 translate-middle-y me-3 p-0 border-0"
                            style={{ zIndex: 5 }}
                            onClick={() => setShowPassword(!showPassword)}
                            type="button"
                            tabIndex={-1}
                          >
                            <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                          </Button>
                        </div>

                        {/* Remember Me and Forgot Password */}
                        <div className="d-flex justify-content-between align-items-center mb-4">
                          <Form.Check
                            type="checkbox"
                            id="rememberMe"
                            label="Remember me"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            disabled={isSubmitting || isLoading}
                          />
                          <Link 
                            to="/forgot-password" 
                            className="text-decoration-none small"
                          >
                            Forgot password?
                          </Link>
                        </div>

                        {/* Submit Button */}
                        <Button
                          type="submit"
                          variant="primary"
                          size="lg"
                          className="w-100 mb-3"
                          disabled={isSubmitting || isLoading}
                        >
                          {isSubmitting || isLoading ? (
                            <>
                              <Spinner size="sm" className="me-2" />
                              Signing in...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-sign-in-alt me-2"></i>
                              Sign In
                            </>
                          )}
                        </Button>

                        {/* Demo Accounts */}
                        <div className="text-center mb-3">
                          <small className="text-muted">Demo Accounts:</small>
                          <div className="mt-2">
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              className="me-2 mb-2"
                              onClick={() => handleDemoLogin('admin@demo.com', 'Admin123')}
                              disabled={isSubmitting || isLoading}
                              type="button"
                            >
                              Admin Demo
                            </Button>
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              className="mb-2"
                              onClick={() => handleDemoLogin('student@demo.com', 'Student123')}
                              disabled={isSubmitting || isLoading}
                              type="button"
                            >
                              Student Demo
                            </Button>
                          </div>
                        </div>
                      </Form>
                    )}
                  </Formik>

                  {/* Sign Up Link */}
                  <div className="text-center">
                    <hr className="my-3" />
                    <p className="mb-0">
                      Don't have an account?{' '}
                      <Link to="/signup" className="text-decoration-none fw-bold">
                        Sign up here
                      </Link>
                    </p>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </>
  );
};

export default Login;
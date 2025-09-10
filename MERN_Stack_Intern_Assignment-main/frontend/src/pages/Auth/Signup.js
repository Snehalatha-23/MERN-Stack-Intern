import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { registerUser, clearError } from '../../redux/slices/authSlice';
import { useAuth } from '../../context/AuthContext';

/**
 * Signup Page Component
 * Handles user registration with email verification
 */

// Validation schema
const signupSchema = Yup.object().shape({
  name: Yup.string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name cannot exceed 50 characters')
    .required('Name is required'),
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    )
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Passwords must match')
    .required('Please confirm your password'),
  role: Yup.string()
    .oneOf(['admin', 'student'], 'Invalid role selected')
    .required('Please select a role'),
  agreeToTerms: Yup.boolean()
    .oneOf([true], 'You must agree to the terms and conditions'),
});

const Signup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, getDashboardRoute } = useAuth();
  
  const { isLoading, error } = useSelector((state) => state.auth);
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(getDashboardRoute(), { replace: true });
    }
  }, [isAuthenticated, navigate, getDashboardRoute]);

  // Clear any existing errors when component mounts
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Handle form submission
  const handleSubmit = async (values, { setSubmitting, setFieldError }) => {
    try {
      const { confirmPassword, agreeToTerms, ...userData } = values;
      await dispatch(registerUser(userData)).unwrap();
      
      // Registration successful
      setRegistrationSuccess(true);
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login', { 
          replace: true,
          state: { message: 'Registration successful! Please check your email for verification.' }
        });
      }, 3000);
      
    } catch (error) {
      // Handle specific error cases
      if (error.includes('email') && error.includes('exists')) {
        setFieldError('email', 'An account with this email already exists');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // If registration was successful, show success message
  if (registrationSuccess) {
    return (
      <>
        <Helmet>
          <title>Registration Successful | {process.env.REACT_APP_NAME}</title>
        </Helmet>

        <div className="auth-container">
          <Container>
            <Row className="justify-content-center">
              <Col md={6} lg={5} xl={4}>
                <Card className="auth-card text-center">
                  <Card.Body>
                    <div className="mb-4">
                      <i className="fas fa-check-circle fa-4x text-success mb-3"></i>
                      <h2 className="h4 fw-bold text-success">Registration Successful!</h2>
                      <p className="text-muted">
                        Please check your email for a verification link to activate your account.
                      </p>
                    </div>
                    
                    <Alert variant="info" className="mb-4">
                      <i className="fas fa-info-circle me-2"></i>
                      You will be redirected to the login page in a few seconds...
                    </Alert>

                    <Button 
                      as={Link} 
                      to="/login" 
                      variant="primary"
                      className="me-2"
                    >
                      Go to Login
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Container>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Sign Up | {process.env.REACT_APP_NAME}</title>
        <meta name="description" content="Create your MERN Intern Assignment account" />
      </Helmet>

      <div className="auth-container">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} lg={6} xl={5}>
              <Card className="auth-card">
                <Card.Body>
                  {/* Logo and Title */}
                  <div className="auth-logo">
                    <div className="text-center mb-4">
                      <i className="fas fa-user-plus fa-3x text-primary mb-3"></i>
                      <h1 className="h3 fw-bold">Create Account</h1>
                      <p className="text-muted">Join our student management system</p>
                    </div>
                  </div>

                  {/* Signup Form */}
                  <Formik
                    initialValues={{
                      name: '',
                      email: '',
                      password: '',
                      confirmPassword: '',
                      role: 'student',
                      agreeToTerms: false,
                    }}
                    validationSchema={signupSchema}
                    onSubmit={handleSubmit}
                  >
                    {({
                      values,
                      errors,
                      touched,
                      handleChange,
                      handleBlur,
                      handleSubmit,
                      isSubmitting,
                    }) => (
                      <Form onSubmit={handleSubmit} noValidate>
                        {/* Global Error Alert */}
                        {error && (
                          <Alert variant="danger" className="mb-3">
                            <i className="fas fa-exclamation-triangle me-2"></i>
                            {error}
                          </Alert>
                        )}

                        {/* Name Field */}
                        <div className="mb-3">
                          <Form.Floating>
                            <Form.Control
                              type="text"
                              name="name"
                              placeholder="Enter your full name"
                              value={values.name}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              isInvalid={!!(errors.name && touched.name)}
                              disabled={isSubmitting || isLoading}
                              autoComplete="name"
                            />
                            <label htmlFor="name">Full Name</label>
                            <Form.Control.Feedback type="invalid">
                              {errors.name}
                            </Form.Control.Feedback>
                          </Form.Floating>
                        </div>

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

                        {/* Role Selection */}
                        <div className="mb-3">
                          <Form.Floating>
                            <Form.Select
                              name="role"
                              value={values.role}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              isInvalid={!!(errors.role && touched.role)}
                              disabled={isSubmitting || isLoading}
                            >
                              <option value="student">Student</option>
                              <option value="admin">Administrator</option>
                            </Form.Select>
                            <label htmlFor="role">Account Type</label>
                            <Form.Control.Feedback type="invalid">
                              {errors.role}
                            </Form.Control.Feedback>
                          </Form.Floating>
                        </div>

                        {/* Password Field */}
                        <div className="mb-3 position-relative">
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
                              autoComplete="new-password"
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

                        {/* Confirm Password Field */}
                        <div className="mb-3 position-relative">
                          <Form.Floating>
                            <Form.Control
                              type={showConfirmPassword ? 'text' : 'password'}
                              name="confirmPassword"
                              placeholder="Confirm your password"
                              value={values.confirmPassword}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              isInvalid={!!(errors.confirmPassword && touched.confirmPassword)}
                              disabled={isSubmitting || isLoading}
                              autoComplete="new-password"
                            />
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <Form.Control.Feedback type="invalid">
                              {errors.confirmPassword}
                            </Form.Control.Feedback>
                          </Form.Floating>
                          
                          {/* Show/Hide Confirm Password Button */}
                          <Button
                            variant="link"
                            size="sm"
                            className="position-absolute top-50 end-0 translate-middle-y me-3 p-0 border-0"
                            style={{ zIndex: 5 }}
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            type="button"
                            tabIndex={-1}
                          >
                            <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                          </Button>
                        </div>

                        {/* Terms and Conditions */}
                        <div className="mb-4">
                          <Form.Check
                            type="checkbox"
                            name="agreeToTerms"
                            id="agreeToTerms"
                            label={
                              <span>
                                I agree to the{' '}
                                <Link to="/terms" target="_blank" className="text-decoration-none">
                                  Terms of Service
                                </Link>{' '}
                                and{' '}
                                <Link to="/privacy" target="_blank" className="text-decoration-none">
                                  Privacy Policy
                                </Link>
                              </span>
                            }
                            checked={values.agreeToTerms}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            isInvalid={!!(errors.agreeToTerms && touched.agreeToTerms)}
                            disabled={isSubmitting || isLoading}
                          />
                          <Form.Control.Feedback type="invalid">
                            {errors.agreeToTerms}
                          </Form.Control.Feedback>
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
                              Creating Account...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-user-plus me-2"></i>
                              Create Account
                            </>
                          )}
                        </Button>
                      </Form>
                    )}
                  </Formik>

                  {/* Login Link */}
                  <div className="text-center">
                    <hr className="my-3" />
                    <p className="mb-0">
                      Already have an account?{' '}
                      <Link to="/login" className="text-decoration-none fw-bold">
                        Sign in here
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

export default Signup;
import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { resetPassword, clearError } from '../../redux/slices/authSlice';

/**
 * Reset Password Page Component
 * Handles password reset with token from email
 */

// Validation schema
const resetPasswordSchema = Yup.object().shape({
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
});

const ResetPassword = () => {
  const { token } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // Clear any existing errors when component mounts
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Validate token exists
  useEffect(() => {
    if (!token) {
      navigate('/forgot-password', { 
        replace: true,
        state: { error: 'Invalid or missing reset token' }
      });
    }
  }, [token, navigate]);

  // Handle form submission
  const handleSubmit = async (values, { setSubmitting, setFieldError }) => {
    try {
      await dispatch(resetPassword({ 
        token, 
        password: values.password 
      })).unwrap();
      
      // Reset successful
      setResetSuccess(true);
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login', { 
          replace: true,
          state: { message: 'Password reset successful! You can now login with your new password.' }
        });
      }, 3000);
      
    } catch (error) {
      // Handle specific error cases
      if (error.includes('token') && error.includes('expired')) {
        setFieldError('password', 'Reset token has expired. Please request a new one.');
      } else if (error.includes('token') && error.includes('invalid')) {
        setFieldError('password', 'Invalid reset token. Please request a new one.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // If reset was successful, show success message
  if (resetSuccess) {
    return (
      <>
        <Helmet>
          <title>Password Reset Successful | {process.env.REACT_APP_NAME}</title>
        </Helmet>

        <div className="auth-container">
          <Container>
            <Row className="justify-content-center">
              <Col md={6} lg={5} xl={4}>
                <Card className="auth-card text-center">
                  <Card.Body>
                    <div className="mb-4">
                      <i className="fas fa-check-circle fa-4x text-success mb-3"></i>
                      <h2 className="h4 fw-bold text-success">Password Reset Successful!</h2>
                      <p className="text-muted">
                        Your password has been updated successfully. You can now login with your new password.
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
                      size="lg"
                      className="w-100"
                    >
                      <i className="fas fa-sign-in-alt me-2"></i>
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
        <title>Reset Password | {process.env.REACT_APP_NAME}</title>
        <meta name="description" content="Create a new password for your MERN Intern Assignment account" />
      </Helmet>

      <div className="auth-container">
        <Container>
          <Row className="justify-content-center">
            <Col md={6} lg={5} xl={4}>
              <Card className="auth-card">
                <Card.Body>
                  {/* Header */}
                  <div className="text-center mb-4">
                    <i className="fas fa-lock-open fa-3x text-primary mb-3"></i>
                    <h1 className="h3 fw-bold">Reset Your Password</h1>
                    <p className="text-muted">
                      Enter your new password below. Make sure it's strong and secure.
                    </p>
                  </div>

                  {/* Reset Password Form */}
                  <Formik
                    initialValues={{
                      password: '',
                      confirmPassword: '',
                    }}
                    validationSchema={resetPasswordSchema}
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
                            {error.includes('token') && (
                              <div className="mt-2">
                                <Link to="/forgot-password" className="text-decoration-none fw-bold">
                                  Request a new reset link
                                </Link>
                              </div>
                            )}
                          </Alert>
                        )}

                        {/* Password Field */}
                        <div className="mb-3 position-relative">
                          <Form.Floating>
                            <Form.Control
                              type={showPassword ? 'text' : 'password'}
                              name="password"
                              placeholder="Enter your new password"
                              value={values.password}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              isInvalid={!!(errors.password && touched.password)}
                              disabled={isSubmitting || isLoading}
                              autoComplete="new-password"
                              autoFocus
                            />
                            <label htmlFor="password">New Password</label>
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
                        <div className="mb-4 position-relative">
                          <Form.Floating>
                            <Form.Control
                              type={showConfirmPassword ? 'text' : 'password'}
                              name="confirmPassword"
                              placeholder="Confirm your new password"
                              value={values.confirmPassword}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              isInvalid={!!(errors.confirmPassword && touched.confirmPassword)}
                              disabled={isSubmitting || isLoading}
                              autoComplete="new-password"
                            />
                            <label htmlFor="confirmPassword">Confirm New Password</label>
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

                        {/* Password Requirements */}
                        <Alert variant="info" className="mb-4">
                          <h6 className="alert-heading">
                            <i className="fas fa-info-circle me-2"></i>
                            Password Requirements:
                          </h6>
                          <ul className="mb-0 ps-3">
                            <li>At least 6 characters long</li>
                            <li>One uppercase letter (A-Z)</li>
                            <li>One lowercase letter (a-z)</li>
                            <li>One number (0-9)</li>
                          </ul>
                        </Alert>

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
                              Resetting Password...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-save me-2"></i>
                              Reset Password
                            </>
                          )}
                        </Button>
                      </Form>
                    )}
                  </Formik>

                  {/* Back to Login */}
                  <div className="text-center">
                    <hr className="my-3" />
                    <Link 
                      to="/login" 
                      className="text-decoration-none d-inline-flex align-items-center"
                    >
                      <i className="fas fa-arrow-left me-2"></i>
                      Back to Login
                    </Link>
                  </div>

                  {/* Security Note */}
                  <div className="text-center mt-3">
                    <small className="text-muted">
                      <i className="fas fa-shield-alt me-1"></i>
                      This reset token will expire after use for security
                    </small>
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

export default ResetPassword;
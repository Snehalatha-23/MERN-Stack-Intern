import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useDispatch } from 'react-redux';
import { changePassword } from '../../redux/slices/authSlice';

/**
 * Change Password Page Component
 * Allows authenticated users to change their password
 */

// Validation schema
const changePasswordSchema = Yup.object().shape({
  currentPassword: Yup.string()
    .min(6, 'Current password must be at least 6 characters')
    .required('Current password is required'),
  newPassword: Yup.string()
    .min(6, 'New password must be at least 6 characters')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    )
    .required('New password is required')
    .notOneOf([Yup.ref('currentPassword')], 'New password must be different from current password'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword'), null], 'Passwords must match')
    .required('Please confirm your new password'),
});

const ChangePassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);

  // Handle form submission
  const handleSubmit = async (values, { setSubmitting, setFieldError }) => {
    try {
      await dispatch(changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword
      })).unwrap();
      
      // Password changed successfully
      setSuccess(true);
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login', { 
          replace: true,
          state: { message: 'Password changed successfully! Please login with your new password.' }
        });
      }, 3000);
      
    } catch (error) {
      // Handle specific error cases
      if (error.includes('current') && error.includes('incorrect')) {
        setFieldError('currentPassword', 'Current password is incorrect');
      } else if (error.includes('different')) {
        setFieldError('newPassword', 'New password must be different from current password');
      } else {
        setFieldError('currentPassword', 'Failed to change password. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // If password was changed successfully, show success message
  if (success) {
    return (
      <>
        <Helmet>
          <title>Password Changed | {process.env.REACT_APP_NAME}</title>
        </Helmet>

        <div className="auth-container">
          <Container>
            <Row className="justify-content-center">
              <Col md={6} lg={5} xl={4}>
                <Card className="auth-card text-center">
                  <Card.Body>
                    <div className="mb-4">
                      <i className="fas fa-check-circle fa-4x text-success mb-3"></i>
                      <h2 className="h4 fw-bold text-success">Password Changed Successfully!</h2>
                      <p className="text-muted">
                        Your password has been updated successfully.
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
        <title>Change Password | {process.env.REACT_APP_NAME}</title>
        <meta name="description" content="Change your password for MERN Intern Assignment" />
      </Helmet>

      <div className="auth-container">
        <Container>
          <Row className="justify-content-center">
            <Col md={6} lg={5} xl={4}>
              <Card className="auth-card">
                <Card.Body>
                  {/* Header */}
                  <div className="text-center mb-4">
                    <i className="fas fa-key fa-3x text-primary mb-3"></i>
                    <h1 className="h3 fw-bold">Change Password</h1>
                    <p className="text-muted">
                      Update your account password
                    </p>
                  </div>

                  {/* Change Password Form */}
                  <Formik
                    initialValues={{
                      currentPassword: '',
                      newPassword: '',
                      confirmPassword: '',
                    }}
                    validationSchema={changePasswordSchema}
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
                        <Alert variant="info" className="mb-4">
                          <i className="fas fa-info-circle me-2"></i>
                          Password must contain at least 6 characters, including one uppercase letter, one lowercase letter, and one number.
                        </Alert>

                        {/* Current Password Field */}
                        <div className="mb-3 position-relative">
                          <Form.Floating>
                            <Form.Control
                              type={showCurrentPassword ? 'text' : 'password'}
                              name="currentPassword"
                              placeholder="Enter your current password"
                              value={values.currentPassword}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              isInvalid={!!(errors.currentPassword && touched.currentPassword)}
                              disabled={isSubmitting}
                              autoComplete="current-password"
                              autoFocus
                            />
                            <label htmlFor="currentPassword">Current Password</label>
                            <Form.Control.Feedback type="invalid">
                              {errors.currentPassword}
                            </Form.Control.Feedback>
                          </Form.Floating>
                          
                          {/* Show/Hide Password Button */}
                          <Button
                            variant="link"
                            size="sm"
                            className="position-absolute top-50 end-0 translate-middle-y me-3 p-0 border-0"
                            style={{ zIndex: 5 }}
                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                            type="button"
                            tabIndex={-1}
                          >
                            <i className={`fas ${showCurrentPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                          </Button>
                        </div>

                        {/* New Password Field */}
                        <div className="mb-3 position-relative">
                          <Form.Floating>
                            <Form.Control
                              type={showNewPassword ? 'text' : 'password'}
                              name="newPassword"
                              placeholder="Enter your new password"
                              value={values.newPassword}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              isInvalid={!!(errors.newPassword && touched.newPassword)}
                              disabled={isSubmitting}
                              autoComplete="new-password"
                            />
                            <label htmlFor="newPassword">New Password</label>
                            <Form.Control.Feedback type="invalid">
                              {errors.newPassword}
                            </Form.Control.Feedback>
                          </Form.Floating>
                          
                          {/* Show/Hide Password Button */}
                          <Button
                            variant="link"
                            size="sm"
                            className="position-absolute top-50 end-0 translate-middle-y me-3 p-0 border-0"
                            style={{ zIndex: 5 }}
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            type="button"
                            tabIndex={-1}
                          >
                            <i className={`fas ${showNewPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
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
                              disabled={isSubmitting}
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

                        {/* Submit Button */}
                        <Button
                          type="submit"
                          variant="primary"
                          size="lg"
                          className="w-100 mb-3"
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? (
                            <>
                              <Spinner size="sm" className="me-2" />
                              Changing Password...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-save me-2"></i>
                              Change Password
                            </>
                          )}
                        </Button>
                      </Form>
                    )}
                  </Formik>

                  {/* Back to Settings */}
                  <div className="text-center">
                    <Link 
                      to="/settings" 
                      className="text-decoration-none d-inline-flex align-items-center"
                    >
                      <i className="fas fa-arrow-left me-2"></i>
                      Back to Settings
                    </Link>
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

export default ChangePassword;
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { Formik } from 'formik';
import * as Yup from 'yup';
import api from '../../api/api';

/**
 * Resend Verification Page Component
 * Allows users to request a new email verification link
 */

// Validation schema
const resendVerificationSchema = Yup.object().shape({
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
});

const ResendVerification = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');

  // Handle form submission
  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setLoading(true);
      setError('');
      
      // Call backend API to resend verification
      const response = await api.post('/auth/resend-verification', { email: values.email });
      
      if (response.data.success) {
        setSuccess(true);
        setSubmittedEmail(values.email);
      } else {
        setError(response.data.message || 'Failed to send verification email');
      }
    } catch (err) {
      console.error('Resend verification error:', err);
      setError(err.response?.data?.message || 'Failed to send verification email');
    } finally {
      setLoading(false);
      setSubmitting(false);
    }
  };

  // If email was sent successfully, show success message
  if (success) {
    return (
      <>
        <Helmet>
          <title>Verification Email Sent | {process.env.REACT_APP_NAME}</title>
        </Helmet>

        <div className="auth-container">
          <Container>
            <Row className="justify-content-center">
              <Col md={6} lg={5} xl={4}>
                <Card className="auth-card text-center">
                  <Card.Body>
                    <div className="mb-4">
                      <i className="fas fa-envelope-circle-check fa-4x text-success mb-3"></i>
                      <h2 className="h4 fw-bold text-success">Check Your Email</h2>
                      <p className="text-muted">
                        We've sent a new verification link to:
                      </p>
                      <p className="fw-bold text-primary">{submittedEmail}</p>
                    </div>
                    
                    <Alert variant="info" className="mb-4 text-start">
                      <h6 className="alert-heading">
                        <i className="fas fa-info-circle me-2"></i>
                        Next Steps:
                      </h6>
                      <ul className="mb-0 ps-3">
                        <li>Check your email inbox (and spam folder)</li>
                        <li>Click the verification link in the email</li>
                        <li>The link will expire in 1 hour for security</li>
                      </ul>
                    </Alert>

                    <div className="d-grid gap-2">
                      <Button 
                        variant="primary"
                        onClick={() => {
                          setSuccess(false);
                          setSubmittedEmail('');
                        }}
                      >
                        <i className="fas fa-arrow-left me-2"></i>
                        Resend Another Email
                      </Button>
                      
                      <Button 
                        as={Link} 
                        to="/login" 
                        variant="outline-secondary"
                      >
                        <i className="fas fa-sign-in-alt me-2"></i>
                        Back to Login
                      </Button>
                    </div>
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
        <title>Resend Verification | {process.env.REACT_APP_NAME}</title>
        <meta name="description" content="Resend email verification for your MERN Intern Assignment account" />
      </Helmet>

      <div className="auth-container">
        <Container>
          <Row className="justify-content-center">
            <Col md={6} lg={5} xl={4}>
              <Card className="auth-card">
                <Card.Body>
                  {/* Header */}
                  <div className="text-center mb-4">
                    <i className="fas fa-paper-plane fa-3x text-warning mb-3"></i>
                    <h1 className="h3 fw-bold">Resend Verification</h1>
                    <p className="text-muted">
                      Enter your email address and we'll send you a new verification link.
                    </p>
                  </div>

                  {/* Resend Verification Form */}
                  <Formik
                    initialValues={{
                      email: '',
                    }}
                    validationSchema={resendVerificationSchema}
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

                        {/* Email Field */}
                        <div className="mb-4">
                          <Form.Floating>
                            <Form.Control
                              type="email"
                              name="email"
                              placeholder="Enter your email"
                              value={values.email}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              isInvalid={!!(errors.email && touched.email)}
                              disabled={isSubmitting || loading}
                              autoComplete="email"
                              autoFocus
                            />
                            <label htmlFor="email">Email Address</label>
                            <Form.Control.Feedback type="invalid">
                              {errors.email}
                            </Form.Control.Feedback>
                          </Form.Floating>
                        </div>

                        {/* Submit Button */}
                        <div className="d-grid gap-2 mb-4">
                          <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            disabled={isSubmitting || loading}
                          >
                            {isSubmitting || loading ? (
                              <>
                                <Spinner size="sm" className="me-2" />
                                Sending Verification Link...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-paper-plane me-2"></i>
                                Send Verification Link
                              </>
                            )}
                          </Button>
                        </div>
                      </Form>
                    )}
                  </Formik>

                  {/* Additional Information */}
                  <Alert variant="light" className="mb-4">
                    <h6 className="alert-heading">
                      <i className="fas fa-lightbulb me-2"></i>
                      Remember Your Password?
                    </h6>
                    <p className="mb-0">
                      If you remember your password, you can{' '}
                      <Link to="/login" className="text-decoration-none fw-bold">
                        sign in here
                      </Link>
                      .
                    </p>
                  </Alert>

                  {/* Back to Login */}
                  <div className="text-center">
                    <Link 
                      to="/login" 
                      className="text-decoration-none d-inline-flex align-items-center"
                    >
                      <i className="fas fa-arrow-left me-2"></i>
                      Back to Login
                    </Link>
                  </div>

                  {/* Security Note */}
                  <div className="text-center mt-4">
                    <small className="text-muted">
                      <i className="fas fa-shield-alt me-1"></i>
                      For security, verification links expire after 1 hour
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

export default ResendVerification;
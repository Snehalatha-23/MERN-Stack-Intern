import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Alert, Spinner } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import api from '../../api/api';

/**
 * Email Verification Page Component
 * Handles email verification with token from email link
 */

const EmailVerification = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [verificationSuccess, setVerificationSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        if (!token) {
          setError('Invalid or missing verification token');
          setLoading(false);
          return;
        }

        // Call backend API to verify email
        const response = await api.get(`/auth/verify-email/${token}`);
        
        if (response.data.success) {
          setVerificationSuccess(true);
        } else {
          setError(response.data.message || 'Email verification failed');
        }
      } catch (err) {
        console.error('Email verification error:', err);
        setError(err.response?.data?.message || 'Email verification failed. The token may be invalid or expired.');
      } finally {
        setLoading(false);
      }
    };

    verifyEmail();
  }, [token]);

  const handleLoginRedirect = () => {
    navigate('/login');
  };

  const handleResendVerification = () => {
    navigate('/resend-verification');
  };

  if (loading) {
    return (
      <>
        <Helmet>
          <title>Verifying Email | {process.env.REACT_APP_NAME}</title>
        </Helmet>

        <div className="auth-container">
          <Container>
            <Row className="justify-content-center">
              <Col md={6} lg={5} xl={4}>
                <Card className="auth-card text-center">
                  <Card.Body>
                    <div className="mb-4">
                      <Spinner animation="border" role="status" className="mb-3">
                        <span className="visually-hidden">Loading...</span>
                      </Spinner>
                      <h2 className="h4 fw-bold">Verifying Email</h2>
                      <p className="text-muted">Please wait while we verify your email address...</p>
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

  if (verificationSuccess) {
    return (
      <>
        <Helmet>
          <title>Email Verified | {process.env.REACT_APP_NAME}</title>
        </Helmet>

        <div className="auth-container">
          <Container>
            <Row className="justify-content-center">
              <Col md={6} lg={5} xl={4}>
                <Card className="auth-card text-center">
                  <Card.Body>
                    <div className="mb-4">
                      <i className="fas fa-check-circle fa-4x text-success mb-3"></i>
                      <h2 className="h4 fw-bold text-success">Email Verified Successfully!</h2>
                      <p className="text-muted">
                        Your email has been verified. You can now login to your account.
                      </p>
                    </div>
                    
                    <Alert variant="info" className="mb-4">
                      <i className="fas fa-info-circle me-2"></i>
                      You will be redirected to the login page in a few seconds...
                    </Alert>

                    <Button 
                      variant="primary"
                      size="lg"
                      className="w-100"
                      onClick={handleLoginRedirect}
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
        <title>Email Verification Failed | {process.env.REACT_APP_NAME}</title>
      </Helmet>

      <div className="auth-container">
        <Container>
          <Row className="justify-content-center">
            <Col md={6} lg={5} xl={4}>
              <Card className="auth-card text-center">
                <Card.Body>
                  <div className="mb-4">
                    <i className="fas fa-exclamation-triangle fa-4x text-danger mb-3"></i>
                    <h2 className="h4 fw-bold text-danger">Email Verification Failed</h2>
                    <p className="text-muted">{error}</p>
                  </div>
                  
                  <Alert variant="warning" className="mb-4 text-start">
                    <h6 className="alert-heading">
                      <i className="fas fa-info-circle me-2"></i>
                      What to do next:
                    </h6>
                    <ul className="mb-0 ps-3">
                      <li>The verification link may have expired</li>
                      <li>Request a new verification email</li>
                      <li>Check your spam/junk folder</li>
                    </ul>
                  </Alert>

                  <div className="d-grid gap-2">
                    <Button 
                      variant="primary"
                      onClick={handleResendVerification}
                    >
                      <i className="fas fa-paper-plane me-2"></i>
                      Resend Verification Email
                    </Button>
                    
                    <Button 
                      variant="outline-secondary"
                      onClick={handleLoginRedirect}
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
};

export default EmailVerification;
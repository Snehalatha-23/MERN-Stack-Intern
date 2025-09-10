import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';

/**
 * User Profile Page Component
 * Displays user profile information
 */

const Profile = () => {
  const { user, getUserDisplayName, getUserInitials } = useAuth();

  return (
    <>
      <Helmet>
        <title>Profile | {process.env.REACT_APP_NAME}</title>
        <meta name="description" content="View and manage your profile information" />
      </Helmet>

      <Container className="py-4">
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card>
              <Card.Header>
                <h5 className="mb-0">
                  <i className="fas fa-user me-2"></i>
                  My Profile
                </h5>
              </Card.Header>
              <Card.Body>
                <div className="text-center mb-4">
                  <div 
                    className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto mb-3"
                    style={{ width: '100px', height: '100px', fontSize: '2rem' }}
                  >
                    {getUserInitials()}
                  </div>
                  <h2>{getUserDisplayName()}</h2>
                  <p className="text-muted">{user?.email}</p>
                </div>

                <Row>
                  <Col md={6}>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Name</label>
                      <p>{user?.name || 'N/A'}</p>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Email</label>
                      <p>{user?.email || 'N/A'}</p>
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Role</label>
                      <p>
                        <span className={`badge bg-${user?.role === 'admin' ? 'warning' : 'primary'}`}>
                          {user?.role || 'N/A'}
                        </span>
                      </p>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Email Verified</label>
                      <p>
                        {user?.isVerified ? (
                          <span className="text-success">
                            <i className="fas fa-check-circle me-1"></i>
                            Verified
                          </span>
                        ) : (
                          <span className="text-warning">
                            <i className="fas fa-exclamation-circle me-1"></i>
                            Not Verified
                          </span>
                        )}
                      </p>
                    </div>
                  </Col>
                </Row>

                <div className="d-flex gap-2 justify-content-center mt-4">
                  <Button variant="primary">
                    <i className="fas fa-edit me-2"></i>
                    Edit Profile
                  </Button>
                  <Button variant="outline-secondary">
                    <i className="fas fa-key me-2"></i>
                    Change Password
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Profile;
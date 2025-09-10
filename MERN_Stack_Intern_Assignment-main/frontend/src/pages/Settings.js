import React from 'react';
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';

/**
 * Settings Page Component
 * Allows users to manage their account settings
 */

const Settings = () => {
  const { user, getUserDisplayName } = useAuth();

  return (
    <>
      <Helmet>
        <title>Settings | {process.env.REACT_APP_NAME}</title>
        <meta name="description" content="Manage your account settings and preferences" />
      </Helmet>

      <Container className="py-4">
        <Row className="justify-content-center">
          <Col lg={8}>
            <h1 className="h3 fw-bold mb-4">Account Settings</h1>
            
            {/* Profile Settings */}
            <Card className="mb-4">
              <Card.Header>
                <h5 className="mb-0">
                  <i className="fas fa-user me-2"></i>
                  Profile Settings
                </h5>
              </Card.Header>
              <Card.Body>
                <Form>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Full Name</Form.Label>
                        <Form.Control 
                          type="text" 
                          defaultValue={user?.name || ''} 
                          placeholder="Enter your full name"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Email Address</Form.Label>
                        <Form.Control 
                          type="email" 
                          defaultValue={user?.email || ''} 
                          placeholder="Enter your email"
                          disabled
                        />
                        <Form.Text className="text-muted">
                          Email cannot be changed
                        </Form.Text>
                      </Form.Group>
                    </Col>
                  </Row>
                  
                  <div className="d-flex justify-content-end">
                    <Button variant="primary">
                      <i className="fas fa-save me-2"></i>
                      Save Changes
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
            
            {/* Notification Settings */}
            <Card className="mb-4">
              <Card.Header>
                <h5 className="mb-0">
                  <i className="fas fa-bell me-2"></i>
                  Notification Settings
                </h5>
              </Card.Header>
              <Card.Body>
                <Form>
                  <Form.Check
                    type="switch"
                    id="email-notifications"
                    label="Email notifications"
                    defaultChecked
                    className="mb-2"
                  />
                  <Form.Check
                    type="switch"
                    id="push-notifications"
                    label="Push notifications"
                    className="mb-2"
                  />
                  <Form.Check
                    type="switch"
                    id="sms-notifications"
                    label="SMS notifications"
                    className="mb-3"
                  />
                  
                  <div className="d-flex justify-content-end">
                    <Button variant="primary">
                      <i className="fas fa-save me-2"></i>
                      Save Preferences
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
            
            {/* Security Settings */}
            <Card>
              <Card.Header>
                <h5 className="mb-0">
                  <i className="fas fa-shield-alt me-2"></i>
                  Security Settings
                </h5>
              </Card.Header>
              <Card.Body>
                <div className="d-grid gap-2">
                  <Button variant="outline-primary" href="/change-password">
                    <i className="fas fa-key me-2"></i>
                    Change Password
                  </Button>
                  <Button variant="outline-secondary">
                    <i className="fas fa-user-clock me-2"></i>
                    Two-Factor Authentication
                  </Button>
                  <Button variant="outline-danger">
                    <i className="fas fa-sign-out-alt me-2"></i>
                    Logout from All Devices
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

export default Settings;
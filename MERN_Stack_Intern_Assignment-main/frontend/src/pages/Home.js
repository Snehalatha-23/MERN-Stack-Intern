import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';

/**
 * Home Page Component
 * Landing page for the application
 */

const Home = () => {
  const { isAuthenticated, getDashboardRoute } = useAuth();

  return (
    <>
      <Helmet>
        <title>Home | {process.env.REACT_APP_NAME}</title>
        <meta name="description" content="MERN Stack Intern Assignment - Student Management System" />
      </Helmet>

      <Container className="py-5">
        {/* Hero Section */}
        <Row className="text-center mb-5">
          <Col>
            <h1 className="display-4 fw-bold text-primary mb-3">
              <i className="fas fa-graduation-cap me-3"></i>
              MERN Intern Assignment
            </h1>
            <p className="lead text-muted mb-4">
              A comprehensive student management system built with the MERN stack
            </p>
            
            {isAuthenticated ? (
              <Button 
                as={Link} 
                to={getDashboardRoute()} 
                variant="primary" 
                size="lg"
                className="me-3"
              >
                <i className="fas fa-tachometer-alt me-2"></i>
                Go to Dashboard
              </Button>
            ) : (
              <div>
                <Button 
                  as={Link} 
                  to="/login" 
                  variant="primary" 
                  size="lg"
                  className="me-3"
                >
                  <i className="fas fa-sign-in-alt me-2"></i>
                  Login
                </Button>
                <Button 
                  as={Link} 
                  to="/signup" 
                  variant="outline-primary" 
                  size="lg"
                >
                  <i className="fas fa-user-plus me-2"></i>
                  Sign Up
                </Button>
              </div>
            )}
          </Col>
        </Row>

        {/* Features Section */}
        <Row className="mb-5">
          <Col md={4} className="mb-4">
            <Card className="h-100 shadow-sm">
              <Card.Body className="text-center">
                <i className="fas fa-shield-alt fa-3x text-primary mb-3"></i>
                <h5>Secure Authentication</h5>
                <p className="text-muted">
                  JWT-based authentication with email verification and password reset functionality.
                </p>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={4} className="mb-4">
            <Card className="h-100 shadow-sm">
              <Card.Body className="text-center">
                <i className="fas fa-users-cog fa-3x text-success mb-3"></i>
                <h5>Role-Based Access</h5>
                <p className="text-muted">
                  Different dashboards and permissions for administrators and students.
                </p>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={4} className="mb-4">
            <Card className="h-100 shadow-sm">
              <Card.Body className="text-center">
                <i className="fas fa-database fa-3x text-info mb-3"></i>
                <h5>Student Management</h5>
                <p className="text-muted">
                  Complete CRUD operations for student data with pagination and search.
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Technology Stack */}
        <Row className="text-center">
          <Col>
            <h3 className="mb-4">Built with Modern Technologies</h3>
            <div className="d-flex justify-content-center flex-wrap gap-3">
              <span className="badge bg-success fs-6 p-3">
                <i className="fab fa-node-js me-2"></i>
                Node.js
              </span>
              <span className="badge bg-primary fs-6 p-3">
                <i className="fab fa-react me-2"></i>
                React
              </span>
              <span className="badge bg-warning text-dark fs-6 p-3">
                <i className="fas fa-server me-2"></i>
                Express.js
              </span>
              <span className="badge bg-success fs-6 p-3">
                <i className="fas fa-database me-2"></i>
                MongoDB
              </span>
              <span className="badge bg-info fs-6 p-3">
                <i className="fab fa-bootstrap me-2"></i>
                Bootstrap
              </span>
              <span className="badge bg-danger fs-6 p-3">
                <i className="fas fa-store me-2"></i>
                Redux
              </span>
            </div>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Home;
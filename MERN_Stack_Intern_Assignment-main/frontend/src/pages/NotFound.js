import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

/**
 * 404 Not Found Page Component
 */

const NotFound = () => {
  return (
    <>
      <Helmet>
        <title>Page Not Found | {process.env.REACT_APP_NAME}</title>
        <meta name="description" content="The page you're looking for doesn't exist" />
      </Helmet>

      <Container className="py-5">
        <Row className="justify-content-center text-center">
          <Col md={6}>
            <div className="mb-5">
              <i className="fas fa-exclamation-triangle fa-5x text-warning mb-4"></i>
              <h1 className="display-1 fw-bold text-primary">404</h1>
              <h2 className="h3 mb-3">Page Not Found</h2>
              <p className="text-muted mb-4">
                Sorry, the page you're looking for doesn't exist. 
                It might have been moved, deleted, or you entered the wrong URL.
              </p>
              
              <div className="d-grid gap-2 d-md-flex justify-content-md-center">
                <Button 
                  as={Link} 
                  to="/" 
                  variant="primary"
                  size="lg"
                >
                  <i className="fas fa-home me-2"></i>
                  Go Home
                </Button>
                
                <Button 
                  onClick={() => window.history.back()}
                  variant="outline-secondary"
                  size="lg"
                >
                  <i className="fas fa-arrow-left me-2"></i>
                  Go Back
                </Button>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default NotFound;
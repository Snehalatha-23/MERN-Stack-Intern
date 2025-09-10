import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';

/**
 * About Page Component
 * Provides information about the application
 */

const About = () => {
  return (
    <>
      <Helmet>
        <title>About | {process.env.REACT_APP_NAME}</title>
        <meta name="description" content="Learn more about the MERN Intern Assignment application" />
      </Helmet>

      <Container className="py-5">
        <Row className="justify-content-center">
          <Col lg={8}>
            <div className="text-center mb-5">
              <h1 className="display-4 fw-bold mb-3">About This Application</h1>
              <p className="lead text-muted">
                A comprehensive student management system built with the MERN stack
              </p>
            </div>

            <Card className="mb-4">
              <Card.Body>
                <h2 className="h4 fw-bold mb-3">
                  <i className="fas fa-graduation-cap text-primary me-2"></i>
                  MERN Intern Assignment
                </h2>
                <p>
                  This application is a full-featured student management system developed as part of a MERN stack internship assignment. 
                  It demonstrates modern web development practices using MongoDB, Express.js, React, and Node.js.
                </p>
              </Card.Body>
            </Card>

            <Row>
              <Col md={6}>
                <Card className="mb-4 h-100">
                  <Card.Body>
                    <h3 className="h5 fw-bold mb-3">
                      <i className="fas fa-users text-success me-2"></i>
                      Features
                    </h3>
                    <ul>
                      <li>User authentication and authorization</li>
                      <li>Role-based access control (Admin/Student)</li>
                      <li>Email verification system</li>
                      <li>Password reset functionality</li>
                      <li>Student CRUD operations</li>
                      <li>Responsive UI with Bootstrap</li>
                      <li>RESTful API design</li>
                    </ul>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6}>
                <Card className="mb-4 h-100">
                  <Card.Body>
                    <h3 className="h5 fw-bold mb-3">
                      <i className="fas fa-cogs text-warning me-2"></i>
                      Technologies
                    </h3>
                    <ul>
                      <li>MongoDB - Database</li>
                      <li>Express.js - Backend Framework</li>
                      <li>React - Frontend Library</li>
                      <li>Node.js - Runtime Environment</li>
                      <li>Redux Toolkit - State Management</li>
                      <li>Bootstrap 5 - UI Framework</li>
                      <li>JWT - Authentication</li>
                    </ul>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            <Card>
              <Card.Body>
                <h3 className="h5 fw-bold mb-3">
                  <i className="fas fa-info-circle text-info me-2"></i>
                  How It Works
                </h3>
                <p>
                  The application allows administrators to manage student records while students can view and update their profiles. 
                  All users must verify their email addresses before accessing the system. 
                  The system includes comprehensive authentication features including login, registration, password reset, and session management.
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default About;
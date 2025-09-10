import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, ProgressBar } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

/**
 * Student Dashboard Component
 * Displays student-specific information and quick actions
 */

const StudentDashboard = () => {
  const { user, getUserDisplayName, getUserInitials } = useAuth();
  const [studentData, setStudentData] = useState({
    courses: [
      { id: 1, name: 'Mathematics 101', code: 'MATH101', credits: 3, grade: 'A-', progress: 75 },
      { id: 2, name: 'Physics 201', code: 'PHYS201', credits: 4, grade: 'B+', progress: 60 },
      { id: 3, name: 'Computer Science 301', code: 'CS301', credits: 3, grade: 'A', progress: 90 }
    ],
    upcomingAssignments: [
      { id: 1, course: 'Mathematics 101', title: 'Calculus Homework 5', dueDate: '2023-06-15', priority: 'High' },
      { id: 2, course: 'Physics 201', title: 'Lab Report 3', dueDate: '2023-06-18', priority: 'Medium' },
      { id: 3, course: 'Computer Science 301', title: 'Project Phase 2', dueDate: '2023-06-20', priority: 'High' }
    ],
    recentGrades: [
      { id: 1, course: 'Mathematics 101', assignment: 'Midterm Exam', grade: 'A-', date: '2023-05-15' },
      { id: 2, course: 'Physics 201', assignment: 'Lab Report 2', grade: 'B+', date: '2023-05-20' },
      { id: 3, course: 'Computer Science 301', assignment: 'Quiz 3', grade: 'A', date: '2023-05-25' }
    ]
  });

  return (
    <>
      <Helmet>
        <title>Student Dashboard | {process.env.REACT_APP_NAME}</title>
      </Helmet>

      <Container className="py-4">
        {/* Welcome Section */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex align-items-center">
              <div 
                className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3"
                style={{ width: '60px', height: '60px', fontSize: '1.5rem' }}
              >
                {getUserInitials()}
              </div>
              <div>
                <h1 className="h3 fw-bold mb-1">Welcome back, {getUserDisplayName()}!</h1>
                <p className="text-muted mb-0">Here's what's happening with your courses today.</p>
              </div>
            </div>
          </Col>
        </Row>

        {/* Stats Cards */}
        <Row className="mb-4">
          <Col md={3} className="mb-3">
            <Card className="h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="text-muted mb-1">Courses</h5>
                    <h2 className="mb-0">{studentData.courses.length}</h2>
                  </div>
                  <div className="bg-primary bg-opacity-10 rounded-circle p-3">
                    <i className="fas fa-book text-primary"></i>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="mb-3">
            <Card className="h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="text-muted mb-1">GPA</h5>
                    <h2 className="mb-0">3.7</h2>
                  </div>
                  <div className="bg-success bg-opacity-10 rounded-circle p-3">
                    <i className="fas fa-graduation-cap text-success"></i>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="mb-3">
            <Card className="h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="text-muted mb-1">Assignments</h5>
                    <h2 className="mb-0">{studentData.upcomingAssignments.length}</h2>
                  </div>
                  <div className="bg-warning bg-opacity-10 rounded-circle p-3">
                    <i className="fas fa-tasks text-warning"></i>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="mb-3">
            <Card className="h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="text-muted mb-1">Attendance</h5>
                    <h2 className="mb-0">92%</h2>
                  </div>
                  <div className="bg-info bg-opacity-10 rounded-circle p-3">
                    <i className="fas fa-calendar-check text-info"></i>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Courses and Upcoming Assignments */}
        <Row className="mb-4">
          <Col lg={8} className="mb-4 mb-lg-0">
            <Card>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                  <i className="fas fa-book me-2"></i>
                  My Courses
                </h5>
                <Button as={Link} to="/student/profile" variant="primary" size="sm">
                  <i className="fas fa-plus me-1"></i>
                  View All
                </Button>
              </Card.Header>
              <Card.Body>
                <Table responsive className="mb-0">
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Credits</th>
                      <th>Grade</th>
                      <th>Progress</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentData.courses.map(course => (
                      <tr key={course.id}>
                        <td>
                          <strong>{course.name}</strong>
                          <div className="text-muted small">{course.code}</div>
                        </td>
                        <td>{course.credits}</td>
                        <td>
                          <Badge bg={getGradeBadgeColor(course.grade)}>
                            {course.grade}
                          </Badge>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <ProgressBar 
                              now={course.progress} 
                              style={{ width: '80px' }} 
                              className="me-2"
                              variant={getProgressVariant(course.progress)}
                            />
                            <span className="small">{course.progress}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4}>
            <Card>
              <Card.Header>
                <h5 className="mb-0">
                  <i className="fas fa-tasks me-2"></i>
                  Upcoming Assignments
                </h5>
              </Card.Header>
              <Card.Body>
                {studentData.upcomingAssignments.length > 0 ? (
                  <div className="list-group list-group-flush">
                    {studentData.upcomingAssignments.map(assignment => (
                      <div key={assignment.id} className="list-group-item px-0 py-3 border-0">
                        <div className="d-flex justify-content-between mb-1">
                          <h6 className="mb-0">{assignment.title}</h6>
                          <Badge bg={getPriorityBadgeColor(assignment.priority)}>
                            {assignment.priority}
                          </Badge>
                        </div>
                        <div className="text-muted small mb-2">{assignment.course}</div>
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="small text-muted">
                            <i className="far fa-calendar me-1"></i>
                            Due: {assignment.dueDate}
                          </span>
                          <Button variant="outline-primary" size="sm">
                            View
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted text-center mb-0">No upcoming assignments</p>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Recent Grades */}
        <Row>
          <Col>
            <Card>
              <Card.Header>
                <h5 className="mb-0">
                  <i className="fas fa-chart-line me-2"></i>
                  Recent Grades
                </h5>
              </Card.Header>
              <Card.Body>
                {studentData.recentGrades.length > 0 ? (
                  <Table responsive className="mb-0">
                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Assignment</th>
                        <th>Grade</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentData.recentGrades.map(grade => (
                        <tr key={grade.id}>
                          <td>{grade.course}</td>
                          <td>{grade.assignment}</td>
                          <td>
                            <Badge bg={getGradeBadgeColor(grade.grade)}>
                              {grade.grade}
                            </Badge>
                          </td>
                          <td>{grade.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  <p className="text-muted text-center mb-0">No recent grades available</p>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

// Helper functions for styling
const getGradeBadgeColor = (grade) => {
  if (!grade) return 'secondary';
  
  if (grade.includes('A')) return 'success';
  if (grade.includes('B')) return 'primary';
  if (grade.includes('C')) return 'warning';
  if (grade.includes('D') || grade.includes('F')) return 'danger';
  return 'secondary';
};

const getPriorityBadgeColor = (priority) => {
  switch (priority) {
    case 'High': return 'danger';
    case 'Medium': return 'warning';
    case 'Low': return 'success';
    default: return 'secondary';
  }
};

const getProgressVariant = (progress) => {
  if (progress >= 80) return 'success';
  if (progress >= 60) return 'warning';
  return 'danger';
};

export default StudentDashboard;
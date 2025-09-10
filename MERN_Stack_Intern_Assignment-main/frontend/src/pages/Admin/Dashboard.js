import React, { useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStudentStats } from '../../redux/slices/studentSlice';
import { useAuth } from '../../context/AuthContext';

/**
 * Admin Dashboard Component
 * Main dashboard for administrators
 */

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { getUserDisplayName } = useAuth();
  const { stats } = useSelector((state) => state.students);

  useEffect(() => {
    // Fetch dashboard statistics
    dispatch(fetchStudentStats());
  }, [dispatch]);

  return (
    <>
      <Helmet>
        <title>Admin Dashboard | {process.env.REACT_APP_NAME}</title>
        <meta name="description" content="Administrator dashboard for student management" />
      </Helmet>

      <Container className="py-4">
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <h1 className="h3 fw-bold mb-1">Admin Dashboard</h1>
            <p className="text-muted mb-0">Welcome back, {getUserDisplayName()}!</p>
          </Col>
          <Col xs="auto">
            <Button as={Link} to="/admin/students/new" variant="primary">
              <i className="fas fa-plus me-2"></i>
              Add Student
            </Button>
          </Col>
        </Row>

        {/* Statistics Cards */}
        <Row className="mb-4">
          <Col md={3} className="mb-3">
            <Card className="stats-card h-100">
              <Card.Body>
                <div className="stats-icon bg-primary text-white">
                  <i className="fas fa-users"></i>
                </div>
                <div className="stats-number">{stats.totalStudents || 0}</div>
                <p className="stats-label">Total Students</p>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={3} className="mb-3">
            <Card className="stats-card h-100">
              <Card.Body>
                <div className="stats-icon bg-success text-white">
                  <i className="fas fa-user-check"></i>
                </div>
                <div className="stats-number">{stats.activeStudents || 0}</div>
                <p className="stats-label">Active Students</p>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={3} className="mb-3">
            <Card className="stats-card h-100">
              <Card.Body>
                <div className="stats-icon bg-info text-white">
                  <i className="fas fa-chart-line"></i>
                </div>
                <div className="stats-number">{stats.averageGPA?.toFixed(2) || '0.00'}</div>
                <p className="stats-label">Average GPA</p>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={3} className="mb-3">
            <Card className="stats-card h-100">
              <Card.Body>
                <div className="stats-icon bg-warning text-white">
                  <i className="fas fa-book"></i>
                </div>
                <div className="stats-number">{stats.byCourse?.length || 0}</div>
                <p className="stats-label">Courses</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Quick Actions and Recent Activity */}
        <Row>
          <Col lg={6} className="mb-4">
            <Card>
              <Card.Header>
                <h5 className="mb-0">
                  <i className="fas fa-bolt me-2"></i>
                  Quick Actions
                </h5>
              </Card.Header>
              <Card.Body>
                <div className="d-grid gap-2">
                  <Button as={Link} to="/admin/students" variant="outline-primary">
                    <i className="fas fa-users me-2"></i>
                    Manage Students
                  </Button>
                  <Button as={Link} to="/admin/students/new" variant="outline-success">
                    <i className="fas fa-user-plus me-2"></i>
                    Add New Student
                  </Button>
                  <Button as={Link} to="/admin/analytics" variant="outline-info">
                    <i className="fas fa-chart-bar me-2"></i>
                    View Analytics
                  </Button>
                  <Button as={Link} to="/admin/settings" variant="outline-secondary">
                    <i className="fas fa-cog me-2"></i>
                    System Settings
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
          
          <Col lg={6} className="mb-4">
            <Card>
              <Card.Header>
                <h5 className="mb-0">
                  <i className="fas fa-chart-pie me-2"></i>
                  Students by Status
                </h5>
              </Card.Header>
              <Card.Body>
                {stats.byStatus?.length > 0 ? (
                  <Table size="sm" className="mb-0">
                    <tbody>
                      {stats.byStatus.map((statusData, index) => (
                        <tr key={index}>
                          <td>
                            <Badge 
                              bg={getStatusBadgeColor(statusData._id)}
                              className="me-2"
                            >
                              {statusData._id}
                            </Badge>
                          </td>
                          <td className="text-end">
                            <strong>{statusData.count}</strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  <p className="text-muted mb-0">No student data available</p>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Top Courses */}
        {stats.byCourse?.length > 0 && (
          <Row>
            <Col>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">
                    <i className="fas fa-graduation-cap me-2"></i>
                    Students by Course
                  </h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive>
                    <thead>
                      <tr>
                        <th>Course</th>
                        <th className="text-center">Students</th>
                        <th className="text-center">Average GPA</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.byCourse.slice(0, 5).map((course, index) => (
                        <tr key={index}>
                          <td>
                            <strong>{course._id}</strong>
                          </td>
                          <td className="text-center">
                            <Badge bg="primary">{course.count}</Badge>
                          </td>
                          <td className="text-center">
                            {course.averageGPA ? course.averageGPA.toFixed(2) : 'N/A'}
                          </td>
                          <td className="text-end">
                            <Button 
                              as={Link} 
                              to={`/admin/students?course=${encodeURIComponent(course._id)}`}
                              variant="outline-primary" 
                              size="sm"
                            >
                              View Students
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                  
                  {stats.byCourse.length > 5 && (
                    <div className="text-center mt-3">
                      <Button as={Link} to="/admin/analytics" variant="outline-secondary">
                        View All Courses
                      </Button>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}
      </Container>
    </>
  );
};

// Helper function to get status badge color
const getStatusBadgeColor = (status) => {
  switch (status?.toLowerCase()) {
    case 'active':
      return 'success';
    case 'inactive':
      return 'secondary';
    case 'graduated':
      return 'info';
    case 'suspended':
      return 'danger';
    default:
      return 'primary';
  }
};

export default AdminDashboard;
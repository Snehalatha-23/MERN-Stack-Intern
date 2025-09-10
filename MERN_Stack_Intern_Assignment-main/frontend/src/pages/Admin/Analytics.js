import React, { useEffect } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchStudentStats } from '../../redux/slices/studentSlice';
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';
import { FaArrowLeft, FaChartBar, FaChartPie, FaChartLine } from 'react-icons/fa';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

/**
 * Analytics Component for Admin
 * Displays detailed analytics and charts for student data
 */

const Analytics = () => {
  const dispatch = useDispatch();
  const { stats, isLoading } = useSelector((state) => state.students);

  useEffect(() => {
    // Fetch analytics data
    dispatch(fetchStudentStats());
  }, [dispatch]);

  // Prepare data for charts
  const statusData = {
    labels: stats.byStatus?.map(item => item._id) || [],
    datasets: [
      {
        label: 'Students by Status',
        data: stats.byStatus?.map(item => item.count) || [],
        backgroundColor: [
          'rgba(40, 167, 69, 0.7)',  // Success - Active
          'rgba(108, 117, 125, 0.7)', // Secondary - Inactive
          'rgba(23, 162, 184, 0.7)',  // Info - Graduated
          'rgba(220, 53, 69, 0.7)'    // Danger - Suspended
        ],
        borderColor: [
          'rgba(40, 167, 69, 1)',
          'rgba(108, 117, 125, 1)',
          'rgba(23, 162, 184, 1)',
          'rgba(220, 53, 69, 1)'
        ],
        borderWidth: 1
      }
    ]
  };

  const courseData = {
    labels: stats.byCourse?.map(item => item._id) || [],
    datasets: [
      {
        label: 'Students by Course',
        data: stats.byCourse?.map(item => item.count) || [],
        backgroundColor: 'rgba(13, 110, 253, 0.7)',
        borderColor: 'rgba(13, 110, 253, 1)',
        borderWidth: 1
      }
    ]
  };

  const gpaTrendData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Average GPA Trend',
        data: [3.2, 3.3, 3.4, 3.5, 3.6, stats.averageGPA || 0],
        fill: false,
        borderColor: 'rgba(40, 167, 69, 1)',
        backgroundColor: 'rgba(40, 167, 69, 0.2)',
        tension: 0.1
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        font: {
          size: 16
        }
      }
    }
  };

  return (
    <>
      <Helmet>
        <title>Analytics Dashboard | {process.env.REACT_APP_NAME}</title>
      </Helmet>

      <Container className="py-4">
        <Row className="mb-4">
          <Col>
            <div className="d-flex align-items-center">
              <Button 
                as={Link} 
                to="/admin/dashboard" 
                variant="outline-secondary" 
                className="me-3"
              >
                <FaArrowLeft />
              </Button>
              <div>
                <h1 className="h3 fw-bold mb-1">
                  <FaChartBar className="me-2" />
                  Analytics Dashboard
                </h1>
                <p className="text-muted mb-0">Detailed insights and statistics about students</p>
              </div>
            </div>
          </Col>
        </Row>

        {/* Key Metrics */}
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

        {/* Charts */}
        <Row>
          <Col lg={6} className="mb-4">
            <Card>
              <Card.Header>
                <h5 className="mb-0">
                  <FaChartPie className="me-2" />
                  Students by Status
                </h5>
              </Card.Header>
              <Card.Body>
                {isLoading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : (
                  <Pie data={statusData} options={chartOptions} />
                )}
              </Card.Body>
            </Card>
          </Col>
          
          <Col lg={6} className="mb-4">
            <Card>
              <Card.Header>
                <h5 className="mb-0">
                  <FaChartBar className="me-2" />
                  Students by Course
                </h5>
              </Card.Header>
              <Card.Body>
                {isLoading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : (
                  <Bar data={courseData} options={chartOptions} />
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row>
          <Col className="mb-4">
            <Card>
              <Card.Header>
                <h5 className="mb-0">
                  <FaChartLine className="me-2" />
                  GPA Trend
                </h5>
              </Card.Header>
              <Card.Body>
                {isLoading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : (
                  <Line data={gpaTrendData} options={chartOptions} />
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Detailed Course Statistics */}
        {stats.byCourse?.length > 0 && (
          <Row>
            <Col>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">
                    <i className="fas fa-graduation-cap me-2"></i>
                    Detailed Course Statistics
                  </h5>
                </Card.Header>
                <Card.Body>
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th>Course</th>
                          <th className="text-center">Students</th>
                          <th className="text-center">Average GPA</th>
                          <th className="text-center">Highest GPA</th>
                          <th className="text-center">Lowest GPA</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.byCourse.map((course, index) => (
                          <tr key={index}>
                            <td>
                              <strong>{course._id}</strong>
                            </td>
                            <td className="text-center">
                              <span className="badge bg-primary">{course.count}</span>
                            </td>
                            <td className="text-center">
                              {course.averageGPA ? course.averageGPA.toFixed(2) : 'N/A'}
                            </td>
                            <td className="text-center">
                              {course.highestGPA ? course.highestGPA.toFixed(2) : 'N/A'}
                            </td>
                            <td className="text-center">
                              {course.lowestGPA ? course.lowestGPA.toFixed(2) : 'N/A'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}
      </Container>
    </>
  );
};

export default Analytics;
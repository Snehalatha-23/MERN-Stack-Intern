import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, InputGroup, Badge, Modal, Pagination } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStudents, deleteStudent, setFilters, setCurrentPage, setPageLimit, toggleCreateModal, toggleEditModal, setSelectedStudent } from '../../redux/slices/studentSlice';
import { FaSearch, FaPlus, FaEdit, FaTrash, FaFilter, FaEye } from 'react-icons/fa';

/**
 * Student List Component for Admin
 * Displays student data table with search, filters, and CRUD operations
 */

const StudentList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { students, pagination, filters, isLoading, isDeleting } = useSelector((state) => state.students);
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [localFilters, setLocalFilters] = useState({
    search: filters.search || '',
    course: filters.course || '',
    status: filters.status || ''
  });

  useEffect(() => {
    // Fetch students when component mounts or when filters/page changes
    dispatch(fetchStudents({
      page: pagination.currentPage,
      limit: pagination.limit,
      search: filters.search,
      course: filters.course,
      status: filters.status,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder
    }));
  }, [dispatch, pagination.currentPage, pagination.limit, filters]);

  // Handle search input change
  const handleSearchChange = (e) => {
    setLocalFilters({
      ...localFilters,
      search: e.target.value
    });
  };

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setLocalFilters({
      ...localFilters,
      [name]: value
    });
  };

  // Apply filters
  const applyFilters = () => {
    dispatch(setFilters(localFilters));
    dispatch(setCurrentPage(1)); // Reset to first page when applying filters
  };

  // Reset filters
  const resetFilters = () => {
    setLocalFilters({
      search: '',
      course: '',
      status: ''
    });
    dispatch(setFilters({
      search: '',
      course: '',
      status: ''
    }));
    dispatch(setCurrentPage(1));
  };

  // Handle page change
  const handlePageChange = (page) => {
    dispatch(setCurrentPage(page));
  };

  // Handle limit change
  const handleLimitChange = (e) => {
    dispatch(setPageLimit(parseInt(e.target.value)));
  };

  // Open delete confirmation modal
  const openDeleteModal = (student) => {
    setStudentToDelete(student);
    setShowDeleteModal(true);
  };

  // Close delete confirmation modal
  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setStudentToDelete(null);
  };

  // Confirm delete
  const confirmDelete = () => {
    if (studentToDelete) {
      dispatch(deleteStudent(studentToDelete._id));
      closeDeleteModal();
    }
  };

  // Edit student
  const editStudent = (student) => {
    dispatch(setSelectedStudent(student._id));
    navigate(`/admin/students/edit/${student._id}`);
  };

  // View student details
  const viewStudent = (student) => {
    // For now, we'll navigate to edit page, but this could be a dedicated view page
    navigate(`/admin/students/edit/${student._id}`);
  };

  return (
    <>
      <Helmet>
        <title>Student Management | {process.env.REACT_APP_NAME}</title>
      </Helmet>

      <Container className="py-4">
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h1 className="h3 fw-bold mb-1">Student Management</h1>
                <p className="text-muted mb-0">Manage all student records and information</p>
              </div>
              <Button 
                as={Link} 
                to="/admin/students/new" 
                variant="primary"
              >
                <FaPlus className="me-2" />
                Add Student
              </Button>
            </div>
          </Col>
        </Row>

        {/* Filters and Search */}
        <Card className="mb-4">
          <Card.Body>
            <Row className="align-items-end">
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Search</Form.Label>
                  <InputGroup>
                    <Form.Control
                      type="text"
                      placeholder="Search by name, email, or ID"
                      value={localFilters.search}
                      onChange={handleSearchChange}
                    />
                    <Button variant="outline-secondary" onClick={applyFilters}>
                      <FaSearch />
                    </Button>
                  </InputGroup>
                </Form.Group>
              </Col>
              
              <Col md={2}>
                <Form.Group className="mb-3">
                  <Form.Label>Course</Form.Label>
                  <Form.Select
                    name="course"
                    value={localFilters.course}
                    onChange={handleFilterChange}
                  >
                    <option value="">All Courses</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={2}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    name="status"
                    value={localFilters.status}
                    onChange={handleFilterChange}
                  >
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="graduated">Graduated</option>
                    <option value="suspended">Suspended</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={4}>
                <div className="d-flex gap-2">
                  <Button variant="primary" onClick={applyFilters}>
                    <FaFilter className="me-2" />
                    Apply Filters
                  </Button>
                  <Button variant="outline-secondary" onClick={resetFilters}>
                    Reset
                  </Button>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Students Table */}
        <Card>
          <Card.Body>
            {isLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2">Loading students...</p>
              </div>
            ) : (
              <>
                <Table responsive className="mb-0">
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Course</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students && students.length > 0 ? (
                      students.map((student) => (
                        <tr key={student._id}>
                          <td>{student.studentId || 'N/A'}</td>
                          <td>
                            <div className="d-flex align-items-center">
                              <div 
                                className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2"
                                style={{ width: '30px', height: '30px', fontSize: '0.75rem' }}
                              >
                                {student.name ? student.name.charAt(0).toUpperCase() : 'U'}
                              </div>
                              <div>
                                <div className="fw-bold">{student.name || 'Unnamed Student'}</div>
                                <div className="text-muted small">GPA: {student.gpa || 'N/A'}</div>
                              </div>
                            </div>
                          </td>
                          <td>{student.email || 'N/A'}</td>
                          <td>{student.course || 'N/A'}</td>
                          <td>
                            <Badge bg={getStatusBadgeColor(student.status)}>
                              {student.status || 'N/A'}
                            </Badge>
                          </td>
                          <td>
                            <div className="d-flex gap-2">
                              <Button 
                                variant="outline-primary" 
                                size="sm"
                                onClick={() => viewStudent(student)}
                              >
                                <FaEye />
                              </Button>
                              <Button 
                                variant="outline-success" 
                                size="sm"
                                onClick={() => editStudent(student)}
                              >
                                <FaEdit />
                              </Button>
                              <Button 
                                variant="outline-danger" 
                                size="sm"
                                onClick={() => openDeleteModal(student)}
                                disabled={isDeleting}
                              >
                                <FaTrash />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center py-5">
                          <div className="text-muted">
                            <FaSearch className="me-2" />
                            No students found matching your criteria
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>

                {/* Pagination */}
                {students && students.length > 0 && (
                  <div className="d-flex justify-content-between align-items-center mt-4">
                    <div>
                      <span className="text-muted">
                        Showing {((pagination.currentPage - 1) * pagination.limit) + 1} to {
                          Math.min(pagination.currentPage * pagination.limit, pagination.totalStudents)
                        } of {pagination.totalStudents} students
                      </span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <Form.Select
                        size="sm"
                        value={pagination.limit}
                        onChange={handleLimitChange}
                        style={{ width: 'auto' }}
                      >
                        <option value={10}>10 per page</option>
                        <option value={25}>25 per page</option>
                        <option value={50}>50 per page</option>
                      </Form.Select>
                      
                      <Pagination className="mb-0">
                        <Pagination.First 
                          onClick={() => handlePageChange(1)} 
                          disabled={pagination.currentPage === 1}
                        />
                        <Pagination.Prev 
                          onClick={() => handlePageChange(pagination.currentPage - 1)} 
                          disabled={pagination.currentPage === 1}
                        />
                        
                        {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                          let page;
                          if (pagination.totalPages <= 5) {
                            page = i + 1;
                          } else if (pagination.currentPage <= 3) {
                            page = i + 1;
                          } else if (pagination.currentPage >= pagination.totalPages - 2) {
                            page = pagination.totalPages - 4 + i;
                          } else {
                            page = pagination.currentPage - 2 + i;
                          }
                          
                          return (
                            <Pagination.Item
                              key={page}
                              active={page === pagination.currentPage}
                              onClick={() => handlePageChange(page)}
                            >
                              {page}
                            </Pagination.Item>
                          );
                        })}
                        
                        <Pagination.Next 
                          onClick={() => handlePageChange(pagination.currentPage + 1)} 
                          disabled={pagination.currentPage === pagination.totalPages}
                        />
                        <Pagination.Last 
                          onClick={() => handlePageChange(pagination.totalPages)} 
                          disabled={pagination.currentPage === pagination.totalPages}
                        />
                      </Pagination>
                    </div>
                  </div>
                )}
              </>
            )}
          </Card.Body>
        </Card>
      </Container>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={closeDeleteModal}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete <strong>{studentToDelete?.name}</strong>? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeDeleteModal}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={confirmDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Deleting...
              </>
            ) : (
              'Delete'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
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

export default StudentList;
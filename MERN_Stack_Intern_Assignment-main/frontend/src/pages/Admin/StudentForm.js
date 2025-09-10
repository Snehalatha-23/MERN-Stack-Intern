import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createStudent, updateStudent, fetchStudentById, clearError } from '../../redux/slices/studentSlice';
import { FaSave, FaArrowLeft, FaUserPlus, FaUserEdit } from 'react-icons/fa';

/**
 * Student Form Component for Admin
 * Form for adding/editing student information
 */

const StudentForm = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentStudent, isCreating, isUpdating, error } = useSelector((state) => state.students);
  
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    studentId: '',
    course: '',
    year: '',
    gpa: '',
    status: 'active',
    phone: '',
    address: ''
  });
  
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    // Clear any previous errors when component mounts
    dispatch(clearError());
    
    // If in edit mode, fetch student data
    if (isEditMode && id) {
      dispatch(fetchStudentById(id));
    }
  }, [dispatch, isEditMode, id]);

  useEffect(() => {
    // Populate form with student data when in edit mode
    if (isEditMode && currentStudent) {
      setFormData({
        name: currentStudent.name || '',
        email: currentStudent.email || '',
        studentId: currentStudent.studentId || '',
        course: currentStudent.course || '',
        year: currentStudent.year || '',
        gpa: currentStudent.gpa || '',
        status: currentStudent.status || 'active',
        phone: currentStudent.phone || '',
        address: currentStudent.address || ''
      });
    }
  }, [currentStudent, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email is invalid';
    }
    
    if (!formData.studentId.trim()) {
      errors.studentId = 'Student ID is required';
    }
    
    if (!formData.course) {
      errors.course = 'Course is required';
    }
    
    if (!formData.year) {
      errors.year = 'Year is required';
    }
    
    if (formData.gpa && (isNaN(formData.gpa) || formData.gpa < 0 || formData.gpa > 4.0)) {
      errors.gpa = 'GPA must be a number between 0.0 and 4.0';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Clear previous errors
    dispatch(clearError());
    
    // Validate form
    if (!validateForm()) {
      return;
    }
    
    // Prepare data for submission
    const studentData = {
      ...formData,
      gpa: formData.gpa ? parseFloat(formData.gpa) : null
    };
    
    try {
      if (isEditMode) {
        // Update existing student
        await dispatch(updateStudent({ id, studentData })).unwrap();
        navigate('/admin/students');
      } else {
        // Create new student
        await dispatch(createStudent(studentData)).unwrap();
        navigate('/admin/students');
      }
    } catch (err) {
      // Error is handled by Redux slice
      console.error('Error submitting form:', err);
    }
  };

  const handleCancel = () => {
    navigate('/admin/students');
  };

  return (
    <>
      <Helmet>
        <title>{isEditMode ? 'Edit Student' : 'Add Student'} | {process.env.REACT_APP_NAME}</title>
      </Helmet>

      <Container className="py-4">
        <Row className="mb-4">
          <Col>
            <div className="d-flex align-items-center">
              <Button 
                as={Link} 
                to="/admin/students" 
                variant="outline-secondary" 
                className="me-3"
              >
                <FaArrowLeft />
              </Button>
              <div>
                <h1 className="h3 fw-bold mb-1">
                  {isEditMode ? (
                    <>
                      <FaUserEdit className="me-2" />
                      Edit Student
                    </>
                  ) : (
                    <>
                      <FaUserPlus className="me-2" />
                      Add Student
                    </>
                  )}
                </h1>
                <p className="text-muted mb-0">
                  {isEditMode ? 'Update student information' : 'Add a new student to the system'}
                </p>
              </div>
            </div>
          </Col>
        </Row>

        <Row>
          <Col lg={8}>
            <Card>
              <Card.Body>
                {error && (
                  <Alert variant="danger" className="mb-4">
                    <i className="fas fa-exclamation-circle me-2"></i>
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Full Name <span className="text-danger">*</span></Form.Label>
                        <Form.Control
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Enter student's full name"
                          isInvalid={!!formErrors.name}
                        />
                        <Form.Control.Feedback type="invalid">
                          {formErrors.name}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Email Address <span className="text-danger">*</span></Form.Label>
                        <Form.Control
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="Enter student's email"
                          isInvalid={!!formErrors.email}
                          disabled={isEditMode}
                        />
                        <Form.Control.Feedback type="invalid">
                          {formErrors.email}
                        </Form.Control.Feedback>
                        {isEditMode && (
                          <Form.Text className="text-muted">
                            Email cannot be changed for existing students
                          </Form.Text>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Student ID <span className="text-danger">*</span></Form.Label>
                        <Form.Control
                          type="text"
                          name="studentId"
                          value={formData.studentId}
                          onChange={handleChange}
                          placeholder="Enter student ID"
                          isInvalid={!!formErrors.studentId}
                        />
                        <Form.Control.Feedback type="invalid">
                          {formErrors.studentId}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Course <span className="text-danger">*</span></Form.Label>
                        <Form.Select
                          name="course"
                          value={formData.course}
                          onChange={handleChange}
                          isInvalid={!!formErrors.course}
                        >
                          <option value="">Select a course</option>
                          <option value="Computer Science">Computer Science</option>
                          <option value="Mathematics">Mathematics</option>
                          <option value="Physics">Physics</option>
                          <option value="Chemistry">Chemistry</option>
                          <option value="Biology">Biology</option>
                          <option value="Engineering">Engineering</option>
                          <option value="Business">Business</option>
                        </Form.Select>
                        <Form.Control.Feedback type="invalid">
                          {formErrors.course}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Year <span className="text-danger">*</span></Form.Label>
                        <Form.Select
                          name="year"
                          value={formData.year}
                          onChange={handleChange}
                          isInvalid={!!formErrors.year}
                        >
                          <option value="">Select year</option>
                          <option value="1">Freshman (Year 1)</option>
                          <option value="2">Sophomore (Year 2)</option>
                          <option value="3">Junior (Year 3)</option>
                          <option value="4">Senior (Year 4)</option>
                          <option value="5">Graduate</option>
                        </Form.Select>
                        <Form.Control.Feedback type="invalid">
                          {formErrors.year}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>GPA</Form.Label>
                        <Form.Control
                          type="number"
                          name="gpa"
                          value={formData.gpa}
                          onChange={handleChange}
                          placeholder="Enter GPA (0.0 - 4.0)"
                          step="0.01"
                          min="0"
                          max="4"
                          isInvalid={!!formErrors.gpa}
                        />
                        <Form.Control.Feedback type="invalid">
                          {formErrors.gpa}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Status</Form.Label>
                        <Form.Select
                          name="status"
                          value={formData.status}
                          onChange={handleChange}
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                          <option value="graduated">Graduated</option>
                          <option value="suspended">Suspended</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Phone Number</Form.Label>
                        <Form.Control
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="Enter phone number"
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-4">
                    <Form.Label>Address</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Enter student's address"
                    />
                  </Form.Group>

                  <div className="d-flex justify-content-end gap-2">
                    <Button 
                      variant="secondary" 
                      onClick={handleCancel}
                      disabled={isCreating || isUpdating}
                    >
                      <i className="fas fa-times me-2"></i>
                      Cancel
                    </Button>
                    <Button 
                      variant="primary" 
                      type="submit" 
                      disabled={isCreating || isUpdating}
                    >
                      {isCreating || isUpdating ? (
                        <>
                          <Spinner 
                            as="span" 
                            animation="border" 
                            size="sm" 
                            role="status" 
                            aria-hidden="true"
                            className="me-2"
                          />
                          {isEditMode ? 'Updating...' : 'Creating...'}
                        </>
                      ) : (
                        <>
                          <FaSave className="me-2" />
                          {isEditMode ? 'Update Student' : 'Add Student'}
                        </>
                      )}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>
          
          <Col lg={4}>
            <Card>
              <Card.Header>
                <h5 className="mb-0">Form Instructions</h5>
              </Card.Header>
              <Card.Body>
                <ul className="mb-0">
                  <li className="mb-2">Fields marked with <span className="text-danger">*</span> are required</li>
                  <li className="mb-2">Student ID must be unique</li>
                  <li className="mb-2">Email must be valid and unique</li>
                  <li className="mb-2">GPA should be between 0.0 and 4.0</li>
                  <li>Phone and address are optional</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default StudentForm;
const express = require('express');
const {
    getStudents,
    getStudent,
    createStudent,
    updateStudent,
    deleteStudent,
    getMyProfile,
    getStudentsByCourse,
    getStudentStats
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { 
    requireAdmin, 
    requireStudent, 
    requireStudentOwnership,
    authorize
} = require('../middleware/roleMiddleware');

const router = express.Router();

/**
 * All routes require authentication
 */
router.use(protect);

/**
 * Admin-only routes
 */

// @route   GET /api/students
// @desc    Get all students with pagination and filtering
// @access  Private (Admin only)
router.get('/', requireAdmin, getStudents);

// @route   POST /api/students
// @desc    Create new student
// @access  Private (Admin only)
router.post('/', requireAdmin, createStudent);

// @route   GET /api/students/stats
// @desc    Get student statistics
// @access  Private (Admin only)
router.get('/stats', requireAdmin, getStudentStats);

// @route   GET /api/students/course/:course
// @desc    Get students by course
// @access  Private (Admin only)
router.get('/course/:course', requireAdmin, getStudentsByCourse);

/**
 * Student-only routes
 */

// @route   GET /api/students/me
// @desc    Get current student's profile
// @access  Private (Student only)
router.get('/me', requireStudent, getMyProfile);

/**
 * Shared routes (Admin or Student with ownership)
 */

// @route   GET /api/students/:id
// @desc    Get single student by ID
// @access  Private (Admin or own profile)
router.get('/:id', requireStudentOwnership, getStudent);

// @route   PUT /api/students/:id
// @desc    Update student
// @access  Private (Admin or own profile)
router.put('/:id', requireStudentOwnership, updateStudent);

/**
 * Admin-only routes (destructive operations)
 */

// @route   DELETE /api/students/:id
// @desc    Delete student
// @access  Private (Admin only)
router.delete('/:id', requireAdmin, deleteStudent);

module.exports = router;
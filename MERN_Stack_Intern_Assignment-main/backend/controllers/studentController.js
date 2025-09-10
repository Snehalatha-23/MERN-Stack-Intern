const Student = require('../models/Student');
const User = require('../models/User');
const { body, validationResult, query } = require('express-validator');

/**
 * @desc    Get all students with pagination and filtering
 * @route   GET /api/students
 * @access  Private (Admin only)
 */
const getStudents = async (req, res) => {
    try {
        // Validation for query parameters
        await query('page')
            .optional()
            .isInt({ min: 1 })
            .withMessage('Page must be a positive integer')
            .run(req);

        await query('limit')
            .optional()
            .isInt({ min: 1, max: 100 })
            .withMessage('Limit must be between 1 and 100')
            .run(req);

        await query('sortBy')
            .optional()
            .isIn(['name', 'email', 'course', 'enrollmentDate', 'status', 'gpa', 'createdAt'])
            .withMessage('Invalid sort field')
            .run(req);

        await query('sortOrder')
            .optional()
            .isIn(['asc', 'desc'])
            .withMessage('Sort order must be asc or desc')
            .run(req);

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        // Parse query parameters
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
        const search = req.query.search || '';
        const course = req.query.course || '';
        const status = req.query.status || '';

        // Build query object
        const queryObj = {};

        // Search functionality
        if (search) {
            queryObj.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { studentId: { $regex: search, $options: 'i' } }
            ];
        }

        // Filter by course
        if (course) {
            queryObj.course = { $regex: course, $options: 'i' };
        }

        // Filter by status
        if (status) {
            queryObj.status = status;
        }

        // Calculate skip value
        const skip = (page - 1) * limit;

        // Execute query with pagination
        const students = await Student.find(queryObj)
            .sort({ [sortBy]: sortOrder })
            .skip(skip)
            .limit(limit)
            .populate('userId', 'name email role isVerified lastLogin');

        // Get total count for pagination
        const totalStudents = await Student.countDocuments(queryObj);
        const totalPages = Math.ceil(totalStudents / limit);

        // Get statistics
        const stats = await Student.getStats();

        res.status(200).json({
            success: true,
            data: {
                students,
                pagination: {
                    currentPage: page,
                    totalPages,
                    totalStudents,
                    limit,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
                },
                stats,
                filters: {
                    search,
                    course,
                    status,
                    sortBy,
                    sortOrder: req.query.sortOrder || 'desc'
                }
            }
        });

    } catch (error) {
        console.error('Get students error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching students',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * @desc    Get single student by ID
 * @route   GET /api/students/:id
 * @access  Private (Admin or own profile)
 */
const getStudent = async (req, res) => {
    try {
        const { id } = req.params;

        const student = await Student.findById(id).populate('userId', 'name email role isVerified lastLogin createdAt');

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        // Check if user can access this student's data
        if (req.user.role === 'student' && student.email !== req.user.email) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. You can only view your own profile.'
            });
        }

        res.status(200).json({
            success: true,
            data: {
                student
            }
        });

    } catch (error) {
        console.error('Get student error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching student',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * @desc    Create new student
 * @route   POST /api/students
 * @access  Private (Admin only)
 */
const createStudent = async (req, res) => {
    try {
        // Validation rules
        await body('name')
            .trim()
            .isLength({ min: 2, max: 50 })
            .withMessage('Name must be between 2 and 50 characters')
            .run(req);

        await body('email')
            .isEmail()
            .normalizeEmail()
            .withMessage('Please provide a valid email')
            .run(req);

        await body('course')
            .trim()
            .isLength({ min: 2, max: 100 })
            .withMessage('Course must be between 2 and 100 characters')
            .run(req);

        await body('enrollmentDate')
            .optional()
            .isISO8601()
            .withMessage('Please provide a valid enrollment date')
            .run(req);

        await body('phone')
            .optional()
            .matches(/^\+?[\d\s-()]+$/)
            .withMessage('Please provide a valid phone number')
            .run(req);

        await body('dateOfBirth')
            .optional()
            .isISO8601()
            .withMessage('Please provide a valid date of birth')
            .run(req);

        await body('gender')
            .optional()
            .isIn(['male', 'female', 'other', 'prefer-not-to-say'])
            .withMessage('Gender must be one of: male, female, other, prefer-not-to-say')
            .run(req);

        await body('status')
            .optional()
            .isIn(['active', 'inactive', 'graduated', 'suspended'])
            .withMessage('Status must be one of: active, inactive, graduated, suspended')
            .run(req);

        await body('gpa')
            .optional()
            .isFloat({ min: 0, max: 4.0 })
            .withMessage('GPA must be between 0 and 4.0')
            .run(req);

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const {
            name,
            email,
            course,
            enrollmentDate,
            phone,
            address,
            dateOfBirth,
            gender,
            status,
            gpa,
            academicInfo,
            emergencyContact
        } = req.body;

        // Check if student with email already exists
        const existingStudent = await Student.findOne({ email });
        if (existingStudent) {
            return res.status(400).json({
                success: false,
                message: 'Student with this email already exists'
            });
        }

        // Create student
        const student = await Student.create({
            name,
            email,
            course,
            enrollmentDate: enrollmentDate || new Date(),
            phone,
            address,
            dateOfBirth,
            gender,
            status: status || 'active',
            gpa,
            academicInfo,
            emergencyContact
        });

        res.status(201).json({
            success: true,
            message: 'Student created successfully',
            data: {
                student
            }
        });

    } catch (error) {
        console.error('Create student error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating student',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * @desc    Update student
 * @route   PUT /api/students/:id
 * @access  Private (Admin or own profile)
 */
const updateStudent = async (req, res) => {
    try {
        const { id } = req.params;

        // Find student first
        const student = await Student.findById(id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        // Check permission for students
        if (req.user.role === 'student' && student.email !== req.user.email) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. You can only update your own profile.'
            });
        }

        // Validation rules (same as create but optional)
        await body('name')
            .optional()
            .trim()
            .isLength({ min: 2, max: 50 })
            .withMessage('Name must be between 2 and 50 characters')
            .run(req);

        await body('email')
            .optional()
            .isEmail()
            .normalizeEmail()
            .withMessage('Please provide a valid email')
            .run(req);

        await body('course')
            .optional()
            .trim()
            .isLength({ min: 2, max: 100 })
            .withMessage('Course must be between 2 and 100 characters')
            .run(req);

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        // Check if email is being changed and if it already exists
        if (req.body.email && req.body.email !== student.email) {
            const existingStudent = await Student.findOne({ email: req.body.email });
            if (existingStudent) {
                return res.status(400).json({
                    success: false,
                    message: 'Student with this email already exists'
                });
            }
        }

        // Fields that students can update
        const studentUpdateFields = [
            'name', 'phone', 'address', 'dateOfBirth', 'gender', 
            'academicInfo', 'emergencyContact'
        ];

        // Fields that only admin can update
        const adminOnlyFields = [
            'email', 'course', 'enrollmentDate', 'status', 'gpa', 'studentId'
        ];

        // Prepare update object
        const updateObj = {};

        // Allow students to update only certain fields
        if (req.user.role === 'student') {
            studentUpdateFields.forEach(field => {
                if (req.body[field] !== undefined) {
                    updateObj[field] = req.body[field];
                }
            });
        } else if (req.user.role === 'admin') {
            // Admin can update all fields
            [...studentUpdateFields, ...adminOnlyFields].forEach(field => {
                if (req.body[field] !== undefined) {
                    updateObj[field] = req.body[field];
                }
            });
        }

        // Update student
        const updatedStudent = await Student.findByIdAndUpdate(
            id,
            updateObj,
            {
                new: true,
                runValidators: true
            }
        ).populate('userId', 'name email role isVerified lastLogin');

        res.status(200).json({
            success: true,
            message: 'Student updated successfully',
            data: {
                student: updatedStudent
            }
        });

    } catch (error) {
        console.error('Update student error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating student',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * @desc    Delete student
 * @route   DELETE /api/students/:id
 * @access  Private (Admin only)
 */
const deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;

        const student = await Student.findById(id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        // Delete student
        await Student.findByIdAndDelete(id);

        // Optionally, also delete the associated user account
        if (student.userId) {
            await User.findByIdAndDelete(student.userId);
        }

        res.status(200).json({
            success: true,
            message: 'Student deleted successfully'
        });

    } catch (error) {
        console.error('Delete student error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting student',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * @desc    Get student by current user (for student dashboard)
 * @route   GET /api/students/me
 * @access  Private (Student only)
 */
const getMyProfile = async (req, res) => {
    try {
        const student = await Student.findOne({ email: req.user.email })
            .populate('userId', 'name email role isVerified lastLogin createdAt');

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student profile not found. Please contact admin.'
            });
        }

        res.status(200).json({
            success: true,
            data: {
                student
            }
        });

    } catch (error) {
        console.error('Get my profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching profile',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * @desc    Get students by course
 * @route   GET /api/students/course/:course
 * @access  Private (Admin only)
 */
const getStudentsByCourse = async (req, res) => {
    try {
        const { course } = req.params;
        const status = req.query.status || 'active';

        const students = await Student.findByCourse(course, { 
            status, 
            limit: parseInt(req.query.limit) || 50,
            sort: { enrollmentDate: -1 }
        });

        res.status(200).json({
            success: true,
            data: {
                students,
                course,
                status,
                count: students.length
            }
        });

    } catch (error) {
        console.error('Get students by course error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching students by course',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * @desc    Get student statistics
 * @route   GET /api/students/stats
 * @access  Private (Admin only)
 */
const getStudentStats = async (req, res) => {
    try {
        const stats = await Student.getStats();

        // Additional statistics
        const courseStats = await Student.aggregate([
            {
                $group: {
                    _id: '$course',
                    count: { $sum: 1 },
                    averageGPA: { $avg: '$gpa' }
                }
            },
            { $sort: { count: -1 } }
        ]);

        const statusStats = await Student.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            data: {
                overview: stats,
                byCourse: courseStats,
                byStatus: statusStats
            }
        });

    } catch (error) {
        console.error('Get student stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching statistics',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

module.exports = {
    getStudents,
    getStudent,
    createStudent,
    updateStudent,
    deleteStudent,
    getMyProfile,
    getStudentsByCourse,
    getStudentStats
};
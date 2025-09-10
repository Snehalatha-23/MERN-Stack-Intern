/**
 * Role-based access control middleware
 * Restricts access based on user roles
 */

/**
 * Middleware to authorize users based on roles
 * @param {...string} roles - Allowed roles for the route
 */
const authorize = (...roles) => {
    return (req, res, next) => {
        // Check if user is authenticated
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required to access this resource'
            });
        }

        // Check if user role is authorized
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required role(s): ${roles.join(', ')}. Your role: ${req.user.role}`
            });
        }

        next();
    };
};

/**
 * Middleware to check if user is admin
 */
const requireAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required'
        });
    }

    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required.'
        });
    }

    next();
};

/**
 * Middleware to check if user is student
 */
const requireStudent = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required'
        });
    }

    if (req.user.role !== 'student') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Student privileges required.'
        });
    }

    next();
};

/**
 * Middleware to check if user can access their own resource or is admin
 * Useful for routes where users should only access their own data
 */
const requireOwnershipOrAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required'
        });
    }

    // Admin can access any resource
    if (req.user.role === 'admin') {
        return next();
    }

    // Check if user is trying to access their own resource
    const userId = req.params.userId || req.params.id;
    const userEmail = req.params.email;

    // Check by user ID
    if (userId && userId !== req.user._id.toString()) {
        return res.status(403).json({
            success: false,
            message: 'Access denied. You can only access your own resources.'
        });
    }

    // Check by email
    if (userEmail && userEmail !== req.user.email) {
        return res.status(403).json({
            success: false,
            message: 'Access denied. You can only access your own resources.'
        });
    }

    next();
};

/**
 * Middleware to check resource ownership for students
 * Students can only access/modify their own student profile
 */
const requireStudentOwnership = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        // Admin can access any student resource
        if (req.user.role === 'admin') {
            return next();
        }

        // For students, check if they're accessing their own profile
        if (req.user.role === 'student') {
            const Student = require('../models/Student');
            const studentId = req.params.id || req.params.studentId;
            
            if (studentId) {
                const student = await Student.findById(studentId);
                
                if (!student) {
                    return res.status(404).json({
                        success: false,
                        message: 'Student not found'
                    });
                }

                // Check if the student profile belongs to the authenticated user
                if (student.email !== req.user.email) {
                    return res.status(403).json({
                        success: false,
                        message: 'Access denied. You can only access your own student profile.'
                    });
                }
            }
        }

        next();
    } catch (error) {
        console.error('Student ownership middleware error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error during authorization'
        });
    }
};

/**
 * Middleware for checking multiple role permissions
 * More flexible than simple authorize middleware
 */
const checkPermissions = (permissions) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        const userRole = req.user.role;
        
        // Check if user's role has required permissions
        const hasPermission = permissions.some(permission => {
            if (typeof permission === 'string') {
                return permission === userRole;
            }
            
            if (typeof permission === 'object') {
                return permission.roles && permission.roles.includes(userRole);
            }
            
            return false;
        });

        if (!hasPermission) {
            return res.status(403).json({
                success: false,
                message: 'Insufficient permissions to access this resource'
            });
        }

        next();
    };
};

/**
 * Middleware to log access attempts for security monitoring
 */
const logAccess = (req, res, next) => {
    const timestamp = new Date().toISOString();
    const userId = req.user ? req.user._id : 'anonymous';
    const userRole = req.user ? req.user.role : 'none';
    const ip = req.ip || req.connection.remoteAddress;
    
    console.log(`[${timestamp}] Access attempt: ${req.method} ${req.originalUrl} | User: ${userId} | Role: ${userRole} | IP: ${ip}`);
    
    next();
};

module.exports = {
    authorize,
    requireAdmin,
    requireStudent,
    requireOwnershipOrAdmin,
    requireStudentOwnership,
    checkPermissions,
    logAccess
};
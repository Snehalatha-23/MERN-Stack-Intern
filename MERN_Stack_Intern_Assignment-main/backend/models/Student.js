const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Student name is required'],
        trim: true,
        maxlength: [50, 'Name cannot exceed 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Student email is required'],
        unique: true,
        lowercase: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please enter a valid email'
        ]
    },
    course: {
        type: String,
        required: [true, 'Course is required'],
        trim: true,
        maxlength: [100, 'Course name cannot exceed 100 characters']
    },
    enrollmentDate: {
        type: Date,
        required: [true, 'Enrollment date is required'],
        default: Date.now
    },
    studentId: {
        type: String,
        unique: true,
        sparse: true // Allows multiple null values but unique non-null values
    },
    phone: {
        type: String,
        match: [/^\+?[\d\s-()]+$/, 'Please enter a valid phone number']
    },
    address: {
        street: { type: String, trim: true },
        city: { type: String, trim: true },
        state: { type: String, trim: true },
        zipCode: { type: String, trim: true },
        country: { type: String, trim: true, default: 'USA' }
    },
    dateOfBirth: {
        type: Date
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other', 'prefer-not-to-say'],
        lowercase: true
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'graduated', 'suspended'],
        default: 'active'
    },
    gpa: {
        type: Number,
        min: 0,
        max: 4.0
    },
    // Reference to User model for authentication
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        sparse: true // Optional reference
    },
    // Additional academic information
    academicInfo: {
        year: {
            type: String,
            enum: ['freshman', 'sophomore', 'junior', 'senior', 'graduate']
        },
        major: String,
        minor: String,
        advisor: String
    },
    // Emergency contact
    emergencyContact: {
        name: String,
        relationship: String,
        phone: String,
        email: String
    }
}, {
    timestamps: true
});

// Indexes for better performance
studentSchema.index({ email: 1 });
studentSchema.index({ studentId: 1 });
studentSchema.index({ course: 1 });
studentSchema.index({ status: 1 });
studentSchema.index({ enrollmentDate: -1 });

// Pre-save middleware to generate student ID
studentSchema.pre('save', async function(next) {
    if (this.isNew && !this.studentId) {
        try {
            // Generate student ID: STU + year + random 4 digits
            const year = new Date().getFullYear();
            const randomNum = Math.floor(1000 + Math.random() * 9000);
            this.studentId = `STU${year}${randomNum}`;
            
            // Check if student ID already exists
            const existingStudent = await this.constructor.findOne({ studentId: this.studentId });
            if (existingStudent) {
                // Generate a new one if exists
                const newRandomNum = Math.floor(1000 + Math.random() * 9000);
                this.studentId = `STU${year}${newRandomNum}`;
            }
        } catch (error) {
            return next(error);
        }
    }
    next();
});

// Virtual for full name (if firstName and lastName were separate)
studentSchema.virtual('displayName').get(function() {
    return this.name;
});

// Virtual for age calculation from date of birth
studentSchema.virtual('age').get(function() {
    if (!this.dateOfBirth) return null;
    
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    
    return age;
});

// Virtual for years enrolled
studentSchema.virtual('yearsEnrolled').get(function() {
    if (!this.enrollmentDate) return 0;
    
    const today = new Date();
    const enrollDate = new Date(this.enrollmentDate);
    const diffTime = Math.abs(today - enrollDate);
    const diffYears = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 365.25));
    
    return diffYears;
});

// Instance method to get student summary
studentSchema.methods.getSummary = function() {
    return {
        id: this._id,
        studentId: this.studentId,
        name: this.name,
        email: this.email,
        course: this.course,
        status: this.status,
        enrollmentDate: this.enrollmentDate,
        gpa: this.gpa
    };
};

// Static method to find students by course
studentSchema.statics.findByCourse = function(course, options = {}) {
    const query = this.find({ course: new RegExp(course, 'i') });
    
    if (options.status) {
        query.where('status').equals(options.status);
    }
    
    if (options.limit) {
        query.limit(options.limit);
    }
    
    if (options.sort) {
        query.sort(options.sort);
    }
    
    return query;
};

// Static method to get student statistics
studentSchema.statics.getStats = async function() {
    const stats = await this.aggregate([
        {
            $group: {
                _id: null,
                totalStudents: { $sum: 1 },
                activeStudents: {
                    $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
                },
                averageGPA: { $avg: '$gpa' },
                courseDistribution: {
                    $push: '$course'
                }
            }
        }
    ]);
    
    return stats[0] || {
        totalStudents: 0,
        activeStudents: 0,
        averageGPA: 0,
        courseDistribution: []
    };
};

// Transform JSON output
studentSchema.set('toJSON', {
    virtuals: true,
    transform: function(doc, ret) {
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model('Student', studentSchema);
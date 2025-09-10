const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        maxlength: [50, 'Name cannot exceed 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please enter a valid email'
        ]
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false // Don't include password in queries by default
    },
    role: {
        type: String,
        enum: ['admin', 'student'],
        default: 'student'
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    verificationToken: {
        type: String,
        select: false
    },
    verificationTokenExpiry: {
        type: Date,
        select: false
    },
    resetPasswordToken: {
        type: String,
        select: false
    },
    resetPasswordExpiry: {
        type: Date,
        select: false
    },
    lastLogin: {
        type: Date
    },
    loginCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Index for email for faster queries
userSchema.index({ email: 1 });

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
    // Only hash the password if it has been modified (or is new)
    if (!this.isModified('password')) return next();

    try {
        // Hash password with cost of 12
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Instance method to check password
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Instance method to generate email verification token
userSchema.methods.generateVerificationToken = function() {
    // Generate random bytes and convert to hex
    const verificationToken = crypto.randomBytes(32).toString('hex');
    
    // Set token and expiry (24 hours)
    this.verificationToken = verificationToken;
    this.verificationTokenExpiry = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    
    return verificationToken;
};

// Instance method to generate password reset token
userSchema.methods.generateResetPasswordToken = function() {
    // Generate random bytes and convert to hex
    const resetToken = crypto.randomBytes(32).toString('hex');
    
    // Set token and expiry (1 hour)
    this.resetPasswordToken = resetToken;
    this.resetPasswordExpiry = Date.now() + 60 * 60 * 1000; // 1 hour
    
    return resetToken;
};

// Static method to find user by verification token
userSchema.statics.findByVerificationToken = function(token) {
    return this.findOne({
        verificationToken: token,
        verificationTokenExpiry: { $gt: Date.now() }
    });
};

// Static method to find user by reset token
userSchema.statics.findByResetToken = function(token) {
    return this.findOne({
        resetPasswordToken: token,
        resetPasswordExpiry: { $gt: Date.now() }
    });
};

// Virtual for user profile (excludes sensitive data)
userSchema.virtual('profile').get(function() {
    return {
        id: this._id,
        name: this.name,
        email: this.email,
        role: this.role,
        isVerified: this.isVerified,
        lastLogin: this.lastLogin,
        createdAt: this.createdAt
    };
});

// Transform JSON output to exclude sensitive fields
userSchema.methods.toJSON = function() {
    const userObject = this.toObject();
    delete userObject.password;
    delete userObject.verificationToken;
    delete userObject.verificationTokenExpiry;
    delete userObject.resetPasswordToken;
    delete userObject.resetPasswordExpiry;
    return userObject;
};

module.exports = mongoose.model('User', userSchema);
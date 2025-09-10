const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Student = require('./models/Student');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const createDemoAccounts = async () => {
  try {
    // Clear existing demo accounts
    await User.deleteMany({
      email: { $in: ['admin@demo.com', 'student@demo.com'] }
    });
    
    await Student.deleteMany({
      email: { $in: ['admin@demo.com', 'student@demo.com'] }
    });
    
    console.log('🧹 Cleared existing demo accounts');
    
    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@demo.com',
      password: 'Admin123',
      role: 'admin',
      isVerified: true
    });
    
    console.log('✅ Admin user created:', adminUser.email);
    
    // Create student user
    const studentUser = await User.create({
      name: 'Student User',
      email: 'student@demo.com',
      password: 'Student123',
      role: 'student',
      isVerified: true
    });
    
    console.log('✅ Student user created:', studentUser.email);
    
    // Create student profile
    const studentProfile = await Student.create({
      name: studentUser.name,
      email: studentUser.email,
      course: 'Computer Science',
      year: '3',
      gpa: 3.75,
      status: 'active',
      enrollmentDate: new Date(),
      userId: studentUser._id
    });
    
    console.log('✅ Student profile created:', studentProfile.email);
    
    console.log('\n🎉 Demo accounts created successfully!');
    console.log('\n🔐 Login credentials:');
    console.log('   Admin: admin@demo.com / Admin123');
    console.log('   Student: student@demo.com / Student123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating demo accounts:', error);
    process.exit(1);
  }
};

const deleteDemoAccounts = async () => {
  try {
    // Delete demo accounts
    await User.deleteMany({
      email: { $in: ['admin@demo.com', 'student@demo.com'] }
    });
    
    await Student.deleteMany({
      email: { $in: ['admin@demo.com', 'student@demo.com'] }
    });
    
    console.log('🗑️  Demo accounts deleted successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error deleting demo accounts:', error);
    process.exit(1);
  }
};

// Check command line arguments
if (process.argv[2] === '-d') {
  deleteDemoAccounts();
} else {
  createDemoAccounts();
}
# MERN Stack Intern Assignment

A comprehensive student management system built with the MERN (MongoDB, Express.js, React, Node.js) stack. This application features authentication with email verification, role-based access control, and full CRUD operations for student management.

## 📋 Features

### Authentication & Authorization
- User registration with email verification
- Login with JWT tokens
- Forgot password and reset via email token
- Change password from dashboard
- Role-based access control (Admin/Student)
- Session management and timeout handling

### Admin Features
- Dashboard with statistics and analytics
- Student management (Create, Read, Update, Delete)
- Pagination for student listings
- Search and filter functionality
- Role-based access control

### Student Features
- Personal dashboard
- View and update own profile
- Role-based access control

### Technical Features
- RESTful API design
- MongoDB with Mongoose schemas
- Redux Toolkit for state management
- Form validation with Formik and Yup
- Responsive UI with Bootstrap 5
- Error handling and logging
- Environment-based configuration

## 📁 Project Structure

```
MERN-Intern-Assignment/
│
├─ backend/
│   ├─ config/           # Database configuration
│   ├─ controllers/      # Request handlers
│   ├─ middleware/       # Authentication and role middleware
│   ├─ models/           # MongoDB schemas
│   ├─ routes/           # API routes
│   ├─ utils/            # Utility functions (email service)
│   ├─ .env              # Environment variables
│   ├─ server.js         # Entry point
│   └─ package.json      # Backend dependencies
│
├─ frontend/
│   ├─ public/           # Static assets
│   ├─ src/
│   │   ├─ api/          # API service configuration
│   │   ├─ components/   # Reusable components
│   │   ├─ context/      # React context providers
│   │   ├─ pages/        # Page components
│   │   ├─ redux/        # Redux store and slices
│   │   ├─ App.js        # Main application component
│   │   └─ index.js      # Entry point
│   ├─ .env              # Frontend environment variables
│   └─ package.json      # Frontend dependencies
│
└─ README.md             # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn package manager
- Git

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the backend directory based on the provided template:
   ```bash
   # Database Configuration
   MONGODB_URI=mongodb://localhost:27017/mern_intern_assignment
   
   # Server Configuration
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   
   # JWT Configuration
   JWT_SECRET=your_super_secret_jwt_key_here_make_it_very_long_and_secure
   JWT_EXPIRE=7d
   
   # Email Configuration (Gmail example)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   EMAIL_FROM=noreply@merninternassignment.com
   
   # Password Reset Token Expiry (in milliseconds)
   RESET_TOKEN_EXPIRE=3600000
   
   # Base URL for frontend routes
   CLIENT_URL=http://localhost:3000
   ```

4. **Start the backend server:**
   ```bash
   # Development mode with nodemon
   npm run dev
   
   # Production mode
   npm start
   ```

### Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the frontend directory:
   ```bash
   # API Base URL
   REACT_APP_API_URL=http://localhost:5000/api
   
   # App Configuration
   REACT_APP_NAME=MERN Intern Assignment
   REACT_APP_VERSION=1.0.0
   
   # Development Configuration
   REACT_APP_ENV=development
   
   # JWT Token Storage Key
   REACT_APP_TOKEN_KEY=mern_intern_token
   
   # Pagination Defaults
   REACT_APP_DEFAULT_PAGE_SIZE=10
   REACT_APP_MAX_PAGE_SIZE=100
   ```

4. **Start the frontend development server:**
   ```bash
   npm start
   ```

## 🗄️ Database Setup

### Local MongoDB Installation

1. **Install MongoDB:**
   - Windows: Download from [MongoDB Community Server](https://www.mongodb.com/try/download/community)
   - macOS: `brew install mongodb-community`
   - Linux: Follow the [official installation guide](https://docs.mongodb.com/manual/administration/install-community/)

2. **Start MongoDB service:**
   ```bash
   # macOS/Linux
   sudo systemctl start mongod
   
   # Or run manually
   mongod
   ```

### MongoDB Atlas (Cloud)

1. **Create a MongoDB Atlas account:**
   - Visit [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a free cluster

2. **Get connection string:**
   - Go to "Database Access" and create a database user
   - Go to "Network Access" and add your IP address
   - Get the connection string from "Clusters" → "Connect" → "Connect your application"

3. **Update your `.env` file:**
   ```bash
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mern_intern_assignment
   ```

## 📧 Email Configuration

### Gmail Setup

1. **Enable 2-Factor Authentication:**
   - Go to your Google Account settings
   - Enable 2-Factor Authentication

2. **Generate App Password:**
   - Go to "Security" → "App passwords"
   - Generate a new app password for "Mail"
   - Use this password in your `.env` file

3. **Update `.env` configuration:**
   ```bash
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_generated_app_password
   EMAIL_FROM=noreply@merninternassignment.com
   ```

### Other Email Providers

For other providers like SendGrid, Mailgun, etc., update the email configuration in the `.env` file with the appropriate SMTP settings.

## 🔐 Environment Variables

### Backend `.env` Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/mern_intern_assignment` |
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` or `production` |
| `FRONTEND_URL` | Frontend URL | `http://localhost:3000` |
| `JWT_SECRET` | JWT secret key | `your_super_secret_key` |
| `JWT_EXPIRE` | JWT expiration | `7d` |
| `EMAIL_HOST` | SMTP host | `smtp.gmail.com` |
| `EMAIL_PORT` | SMTP port | `587` |
| `EMAIL_USER` | Email username | `your_email@gmail.com` |
| `EMAIL_PASS` | Email password | `your_app_password` |
| `EMAIL_FROM` | Sender email | `noreply@merninternassignment.com` |
| `RESET_TOKEN_EXPIRE` | Reset token expiry (ms) | `3600000` |
| `CLIENT_URL` | Client base URL | `http://localhost:3000` |

### Frontend `.env` Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `REACT_APP_API_URL` | Backend API URL | `http://localhost:5000/api` |
| `REACT_APP_NAME` | Application name | `MERN Intern Assignment` |
| `REACT_APP_ENV` | Environment | `development` |
| `REACT_APP_TOKEN_KEY` | JWT token key | `mern_intern_token` |
| `REACT_APP_DEFAULT_PAGE_SIZE` | Default page size | `10` |

## 🔄 API Endpoints

### Authentication Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/verify-email/:token` | Verify email |
| POST | `/api/auth/resend-verification` | Resend verification email |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password/:token` | Reset password |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/change-password` | Change password |
| POST | `/api/auth/logout` | Logout user |

### Student Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | Get all students (Admin) |
| GET | `/api/students/:id` | Get student by ID |
| POST | `/api/students` | Create student (Admin) |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student (Admin) |
| GET | `/api/students/me` | Get current student profile |
| GET | `/api/students/stats` | Get student statistics (Admin) |
| GET | `/api/students/course/:course` | Get students by course (Admin) |

## 🛠️ Development

### Running in Development Mode

1. **Start backend server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start frontend development server:**
   ```bash
   cd frontend
   npm start
   ```

### Building for Production

1. **Build frontend:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Start production server:**
   ```bash
   cd backend
   npm start
   ```

## 🧪 Testing

### Backend Testing

The backend includes comprehensive error handling and validation. To test the API endpoints:

1. **Using Postman or curl:**
   ```bash
   # Register a new user
   curl -X POST http://localhost:5000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"John Doe","email":"john@example.com","password":"Password123","role":"student"}'
   ```

2. **Using the frontend application:**
   - Visit `http://localhost:3000`
   - Use the registration and login forms

### Demo Accounts

For testing purposes, you can use these demo accounts:

- **Admin Demo:**
  - Email: `admin@demo.com`
  - Password: `Admin123`

- **Student Demo:**
  - Email: `student@demo.com`
  - Password: `Student123`

#### Creating Demo Accounts

To create the demo accounts in your database, use the seeder script:

```bash
# Navigate to the backend directory
cd backend

# Run the seeder to create demo accounts
npm run seed

# To remove demo accounts (if needed)
npm run seed:delete
```

After running the seeder, you can log in using the demo credentials directly from the login page using the "Admin Demo" and "Student Demo" buttons.

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Email verification for new accounts
- Password reset with time-limited tokens
- Role-based access control
- Input validation and sanitization
- CORS protection
- Rate limiting (can be added)
- Helmet.js for HTTP headers security

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop browsers
- Tablets
- Mobile devices

Built with Bootstrap 5, which provides a mobile-first approach.

## 🚨 Troubleshooting

### Common Issues

1. **MongoDB Connection Error:**
   - Ensure MongoDB is running
   - Check your `MONGODB_URI` in `.env`
   - Verify network connectivity

2. **Email Not Sending:**
   - Check email configuration in `.env`
   - Verify SMTP settings
   - Ensure app password is correct (for Gmail)

3. **CORS Errors:**
   - Check `FRONTEND_URL` in backend `.env`
   - Ensure frontend is running on the correct port

4. **JWT Token Issues:**
   - Verify `JWT_SECRET` is set
   - Check token expiration settings

### Debugging

1. **Enable detailed logging:**
   Set `NODE_ENV=development` in your backend `.env`

2. **Check browser console:**
   Open developer tools in your browser to see frontend errors

3. **Check server logs:**
   Look at the terminal where the backend server is running

## 📚 Technologies Used

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **nodemailer** - Email sending
- **dotenv** - Environment variables
- **cors** - Cross-Origin Resource Sharing

### Frontend
- **React** - JavaScript library for UI
- **Redux Toolkit** - State management
- **React Router** - Routing
- **Bootstrap 5** - CSS framework
- **Formik** - Form handling
- **Yup** - Form validation
- **Axios** - HTTP client
- **React Hot Toast** - Notifications

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with the MERN stack
- Inspired by modern web development practices
- Designed for educational purposes

---

## 🚀 Ready to Use

Once you've completed the setup:

1. Open your browser to `http://localhost:3000`
2. Register a new account or use the demo accounts
3. Verify your email (check console for verification link in development)
4. Log in and explore the application

The application is ready for further development and customization!

## 🚀 Deployment

### Prerequisites for Deployment

1. **MongoDB Atlas Account**
   - Create a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account
   - Set up a free cluster
   - Configure database access and network permissions

2. **Deployment Platform Account**
   - Choose a deployment platform (Render, Heroku, Vercel, etc.)
   - Create an account and connect to your GitHub repository

### Environment Variables for Production

Ensure you have the following environment variables configured for production deployment:

**Backend Environment Variables:**
```bash
# Database Configuration
MONGODB_URI=your_mongodb_atlas_connection_string

# Server Configuration
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
CLIENT_URL=https://your-frontend-domain.com

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_very_long_and_secure
JWT_EXPIRE=7d

# Email Configuration (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=noreply@yourdomain.com

# Password Reset Token Expiry (in milliseconds)
RESET_TOKEN_EXPIRE=3600000
```

**Frontend Environment Variables:**
```bash
# API Base URL
REACT_APP_API_URL=https://your-backend-domain.com/api

# App Configuration
REACT_APP_NAME=MERN Intern Assignment
REACT_APP_ENV=production
REACT_APP_TOKEN_KEY=mern_intern_token
REACT_APP_DEFAULT_PAGE_SIZE=10
```

### Deployment Options

#### Option 1: Render (Recommended)

1. **Deploy Backend:**
   - Create a new Web Service on Render
   - Connect your GitHub repository
   - Set Root Directory to `backend`
   - Set Build Command to `npm install`
   - Set Start Command to `npm start`
   - Add all backend environment variables

2. **Deploy Frontend:**
   - Create a new Static Site on Render
   - Connect your GitHub repository
   - Set Root Directory to `frontend`
   - Set Build Command to `npm install && npm run build`
   - Set Publish Directory to `build`
   - Add all frontend environment variables

#### Option 2: Heroku + Vercel

1. **Deploy Backend to Heroku:**
   ```bash
   # Login to Heroku
   heroku login
   
   # Create new app
   heroku create your-app-name
   
   # Set environment variables
   heroku config:set MONGODB_URI=your_mongodb_connection_string
   heroku config:set JWT_SECRET=your_jwt_secret
   # ... set other environment variables
   
   # Deploy
   git push heroku main
   ```

2. **Deploy Frontend to Vercel:**
   - Connect your GitHub repository to Vercel
   - Set framework preset to Create React App
   - Set root directory to `frontend`
   - Add environment variables in Vercel dashboard

### Post-Deployment Steps

1. **Create Demo Accounts:**
   After deployment, create demo accounts using the seeder:
   ```bash
   # SSH into your deployed backend or run locally with production env
   npm run seed
   ```

2. **Test the Application:**
   - Visit your frontend URL
   - Test login with demo accounts
   - Verify all functionality works correctly

3. **Configure Custom Domain (Optional):**
   - Set up custom domains for both frontend and backend
   - Configure SSL certificates
   - Update environment variables accordingly

### Monitoring and Maintenance

- Monitor application logs for errors
- Regularly update dependencies
- Backup your MongoDB database
- Rotate sensitive environment variables periodically

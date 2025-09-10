import React from 'react';
import { Navbar, Nav, NavDropdown, Container, Badge, Button } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logoutUser } from '../redux/slices/authSlice';
import { useAuth } from '../context/AuthContext';

/**
 * Navigation Bar Component
 * Responsive navbar with authentication-aware navigation
 */

const AppNavbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    isAuthenticated,
    user,
    getUserDisplayName,
    getUserInitials,
    isAdmin,
    canAccessAdmin,
    canAccessStudent
  } = useAuth();

  // Handle logout
  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout error:', error);
      // Force navigation even if logout fails
      navigate('/login', { replace: true });
    }
  };

  // Check if current path is active
  const isActiveLink = (path) => {
    return location.pathname === path || location.pathname.startsWith(path);
  };

  return (
    <Navbar bg="white" expand="lg" className="shadow-sm" fixed="top">
      <Container>
        {/* Brand */}
        <Navbar.Brand as={Link} to="/" className="fw-bold d-flex align-items-center">
          <i className="fas fa-graduation-cap text-primary me-2 fs-4"></i>
          <span className="text-primary">MERN</span>
          <span className="text-secondary ms-1">Intern</span>
        </Navbar.Brand>

        {/* Mobile toggle */}
        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">
          {/* Navigation Links */}
          <Nav className="me-auto">
            {/* Public Links */}
            {!isAuthenticated && (
              <>
                <Nav.Link as={Link} to="/" active={isActiveLink('/')}>
                  <i className="fas fa-home me-1"></i>
                  Home
                </Nav.Link>
                <Nav.Link as={Link} to="/about" active={isActiveLink('/about')}>
                  <i className="fas fa-info-circle me-1"></i>
                  About
                </Nav.Link>
              </>
            )}

            {/* Admin Links */}
            {canAccessAdmin() && (
              <NavDropdown 
                title={
                  <span>
                    <i className="fas fa-cogs me-1"></i>
                    Admin
                  </span>
                } 
                id="admin-nav-dropdown"
              >
                <NavDropdown.Item 
                  as={Link} 
                  to="/admin/dashboard"
                  active={isActiveLink('/admin/dashboard')}
                >
                  <i className="fas fa-tachometer-alt me-2"></i>
                  Dashboard
                </NavDropdown.Item>
                <NavDropdown.Item 
                  as={Link} 
                  to="/admin/students"
                  active={isActiveLink('/admin/students')}
                >
                  <i className="fas fa-users me-2"></i>
                  Students
                </NavDropdown.Item>
                <NavDropdown.Item 
                  as={Link} 
                  to="/admin/analytics"
                  active={isActiveLink('/admin/analytics')}
                >
                  <i className="fas fa-chart-bar me-2"></i>
                  Analytics
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item 
                  as={Link} 
                  to="/admin/settings"
                  active={isActiveLink('/admin/settings')}
                >
                  <i className="fas fa-cog me-2"></i>
                  Settings
                </NavDropdown.Item>
              </NavDropdown>
            )}

            {/* Student Links */}
            {canAccessStudent() && (
              <>
                <Nav.Link 
                  as={Link} 
                  to="/student/dashboard"
                  active={isActiveLink('/student/dashboard')}
                >
                  <i className="fas fa-tachometer-alt me-1"></i>
                  Dashboard
                </Nav.Link>
                <Nav.Link 
                  as={Link} 
                  to="/student/profile"
                  active={isActiveLink('/student/profile')}
                >
                  <i className="fas fa-user me-1"></i>
                  My Profile
                </Nav.Link>
              </>
            )}
          </Nav>

          {/* Right side navigation */}
          <Nav>
            {isAuthenticated ? (
              <>
                {/* Notification Bell (placeholder) */}
                <Nav.Link as={Link} to="/settings" className="position-relative me-2">
                  <i className="fas fa-bell"></i>
                  <Badge 
                    bg="danger" 
                    pill 
                    className="position-absolute top-0 start-100 translate-middle"
                    style={{ fontSize: '0.7rem' }}
                  >
                    0
                  </Badge>
                </Nav.Link>

                {/* User Dropdown */}
                <NavDropdown
                  title={
                    <span className="d-flex align-items-center">
                      <div 
                        className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2"
                        style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}
                      >
                        {getUserInitials()}
                      </div>
                      <span className="d-none d-md-inline">{getUserDisplayName()}</span>
                    </span>
                  }
                  id="user-nav-dropdown"
                  align="end"
                >
                  {/* User Info */}
                  <div className="px-3 py-2 border-bottom">
                    <div className="fw-bold">{getUserDisplayName()}</div>
                    <div className="text-muted small">{user?.email}</div>
                    <Badge 
                      bg={user?.role === 'admin' ? 'warning' : 'primary'} 
                      className="mt-1"
                    >
                      {user?.role}
                    </Badge>
                  </div>

                  {/* Profile Link */}
                  <NavDropdown.Item as={Link} to="/profile">
                    <i className="fas fa-user me-2"></i>
                    Profile
                  </NavDropdown.Item>

                  {/* Change Password */}
                  <NavDropdown.Item as={Link} to="/change-password">
                    <i className="fas fa-key me-2"></i>
                    Change Password
                  </NavDropdown.Item>

                  {/* Settings */}
                  <NavDropdown.Item as={Link} to="/settings">
                    <i className="fas fa-cog me-2"></i>
                    Settings
                  </NavDropdown.Item>

                  <NavDropdown.Divider />

                  {/* Logout */}
                  <NavDropdown.Item onClick={handleLogout}>
                    <i className="fas fa-sign-out-alt me-2 text-danger"></i>
                    <span className="text-danger">Logout</span>
                  </NavDropdown.Item>
                </NavDropdown>
              </>
            ) : (
              /* Authentication Buttons */
              <div className="d-flex gap-2">
                <Button 
                  as={Link} 
                  to="/login" 
                  variant="outline-primary"
                  size="sm"
                >
                  <i className="fas fa-sign-in-alt me-1"></i>
                  Login
                </Button>
                <Button 
                  as={Link} 
                  to="/signup" 
                  variant="primary"
                  size="sm"
                >
                  <i className="fas fa-user-plus me-1"></i>
                  Sign Up
                </Button>
              </div>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default AppNavbar;
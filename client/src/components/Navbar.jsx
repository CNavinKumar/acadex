import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { BiBookOpen, BiLogInCircle, BiLayout } from 'react-icons/bi';
import DarkModeToggle from './DarkModeToggle';
import logoImg from '../assets/clg logo.jpeg';

const Navbar = ({ websiteName = 'Acadex' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminLoggedIn = !!localStorage.getItem('adminToken');

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
        <img src={logoImg} alt="College Logo" style={{ height: '50px', objectFit: 'contain' }} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: '1.2', textTransform: 'uppercase' }}>
            Shree Venkateshwara Hi-Tech Engineering College
          </span>
          <span style={{ fontSize: '1.4rem', color: 'var(--accent-primary)', lineHeight: '1.2' }}>
            {websiteName}
          </span>
        </div>
      </Link>

      <div className="nav-links">
        {location.pathname === '/' && (
          <>
            <a href="#materials" className="nav-link">Materials</a>
          </>
        )}

        <DarkModeToggle />

        {location.pathname !== '/login' && (
          isAdminLoggedIn ? (
            <Link to="/admin/dashboard" className="btn btn-primary">
              <BiLayout />
              <span>Dashboard</span>
            </Link>
          ) : (
            <Link to="/login" className="btn btn-secondary">
              <BiLogInCircle />
              <span>Staff Login</span>
            </Link>
          )
        )}
      </div>
    </nav>
  );
};

export default Navbar;

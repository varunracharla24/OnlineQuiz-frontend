import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  // Read theme from localStorage or default to 'dark'
  const [theme, setTheme] = useState(localStorage.getItem('app-theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo text-gradient">
          ⚡ QuizMaster
        </Link>
        <div className="navbar-menu">
          <button className="theme-toggle" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          {isAuthenticated ? (
            <>
              {user?.role === 'admin' && (
                <>
                  <Link to="/admin" className="navbar-link" style={{color: 'var(--success)'}}>Admin Panel</Link>
                  <Link to="/admin/quizzes" className="navbar-link" style={{color: 'var(--warning)'}}>Manage Quizzes</Link>
                </>
              )}
              <Link to="/dashboard" className="navbar-link">Dashboard</Link>
              <span className="navbar-user">Hello, {user?.username || 'User'}</span>
              <button onClick={handleLogout} className="navbar-logout">Sign Out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">Login</Link>
              <Link to="/register" className="navbar-link">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

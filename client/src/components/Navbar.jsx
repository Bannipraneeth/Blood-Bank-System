import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-primary-700">🩸</span>
            <span className="text-xl font-bold text-primary-700">Blood Bank System</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-700 hover:text-primary-700 transition">
              Home
            </Link>
            {!isAuthenticated ? (
              <>
                <Link to="/find-donor" className="text-gray-700 hover:text-primary-700 transition">
                  Find Donor
                </Link>
                <Link to="/login" className="text-gray-700 hover:text-primary-700 transition">
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link to="/find-donor" className="text-gray-700 hover:text-primary-700 transition">
                  Find Donor
                </Link>
                <Link to="/request-blood" className="text-gray-700 hover:text-primary-700 transition">
                  Request Blood
                </Link>
                <Link to="/dashboard" className="text-gray-700 hover:text-primary-700 transition">
                  Dashboard
                </Link>
                <Link to="/chat" className="text-gray-700 hover:text-primary-700 transition">
                  Chat
                </Link>
                <span className="text-gray-600">Hi, {user?.email}</span>
                <button onClick={handleLogout} className="btn-secondary">
                  Logout
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 space-y-2">
            <Link to="/" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">
              Home
            </Link>
            {!isAuthenticated ? (
              <>
                <Link to="/find-donor" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">
                  Find Donor
                </Link>
                <Link to="/login" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">
                  Login
                </Link>
                <Link to="/register" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link to="/find-donor" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">
                  Find Donor
                </Link>
                <Link to="/request-blood" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">
                  Request Blood
                </Link>
                <Link to="/dashboard" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">
                  Dashboard
                </Link>
                <Link to="/chat" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">
                  Chat
                </Link>
                <div className="px-4 py-2 text-gray-600">Hi, {user?.email}</div>
                <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100">
                  Logout
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;


import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navigation({ showBackButton = false, backTo = null }) {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleBack = () => {
    if (backTo) {
      navigate(backTo);
    } else {
      navigate(-1);
    }
  };

  // Don't show navigation on login/register pages
  if (location.pathname === "/login" || location.pathname === "/register") {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="nav-left">
        {showBackButton && (
          <button onClick={handleBack} className="back-button" title="Go back">
            ← Back
          </button>
        )}
        <Link to="/" className="logo">
          MindMatters
        </Link>
      </div>
      <div className="nav-links">
        <Link to="/" className="nav-link">Home</Link>
        <Link to="/features" className="nav-link">Features</Link>
        {isAuthenticated && (
          <>
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
            <Link to="/journal" className="nav-link">Journal</Link>
            <Link to="/goals" className="nav-link">Goals</Link>
            <Link to="/assessment" className="nav-link">Assessment</Link>
            <Link to="/meditation" className="nav-link">Meditation</Link>
          </>
        )}
        {isAuthenticated ? (
          <>
            <span className="nav-link user-name" title={user?.email}>
              👤 {user?.name}
            </span>
            <button
              onClick={handleLogout}
              className="nav-link logout-btn"
              title="Logout"
            >
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="nav-link">Login</Link>
        )}
      </div>
    </nav>
  );
}


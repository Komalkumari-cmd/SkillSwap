import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Layout.css';

const Navbar = ({ user, setUser }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🎓</span>
          SkillSwap
        </Link>

        <div className="navbar-menu">
          {user ? (
            <>
              <Link to="/doubts" className="nav-link">
                Doubts
              </Link>
              <Link to="/doubts/new" className="nav-link">
                Post Doubt
              </Link>
              <div className="user-menu">
                <span className="user-name">
                  {user.name}
                  {user.role && <span className="user-role">({user.role})</span>}
                </span>
                <button onClick={handleLogout} className="btn btn-logout">
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link to="/register" className="btn btn-register">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

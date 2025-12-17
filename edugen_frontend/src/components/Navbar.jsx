import { useState } from 'react';

function Navbar({ 
  currentUser, 
  onLogout, 
  onNavigate,
  currentPage 
}) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleProfileClick = () => {
    setShowProfileMenu(!showProfileMenu);
  };

  const handleLogout = () => {
    setShowProfileMenu(false);
    onLogout();
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <div className="navbar-logo" onClick={() => onNavigate('home')}>
          <div className="logo-icon">🎓</div>
          <span className="logo-text">EduGen</span>
        </div>

        {/* Desktop Menu */}
        <div className="navbar-menu">
          <button 
            className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
            onClick={() => onNavigate('home')}
          >
            Home
          </button>
          <button 
            className={`nav-link ${currentPage === 'about' ? 'active' : ''}`}
            onClick={() => onNavigate('about')}
          >
            About Us
          </button>
          <button 
            className={`nav-link ${currentPage === 'contact' ? 'active' : ''}`}
            onClick={() => onNavigate('contact')}
          >
            Contact
          </button>
        </div>

        {/* Right Side - Auth/Profile */}
        <div className="navbar-actions">
          {currentUser ? (
            <div className="profile-container">
              <button className="profile-btn" onClick={handleProfileClick}>
                <div className="profile-avatar">
                  {currentUser.username?.charAt(0).toUpperCase() || currentUser.full_name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <span className="profile-name">{currentUser.username || currentUser.full_name}</span>
                <span className="dropdown-arrow">▼</span>
              </button>

              {showProfileMenu && (
                <div className="profile-dropdown">
                  <div className="dropdown-header">
                    <div className="dropdown-avatar">
                      {currentUser.username?.charAt(0).toUpperCase() || currentUser.full_name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="dropdown-info">
                      <div className="dropdown-name">{currentUser.full_name || currentUser.username}</div>
                      <div className="dropdown-email">{currentUser.email}</div>
                    </div>
                  </div>
                  <div className="dropdown-divider"></div>
                  <button className="dropdown-item" onClick={() => {
                    setShowProfileMenu(false);
                    onNavigate('profile');
                  }}>
                    <span className="dropdown-icon">👤</span>
                    My Profile
                  </button>
                  <button className="dropdown-item" onClick={() => {
                    setShowProfileMenu(false);
                    onNavigate('settings');
                  }}>
                    <span className="dropdown-icon">⚙️</span>
                    Settings
                  </button>
                  <div className="dropdown-divider"></div>
                  <button className="dropdown-item logout" onClick={handleLogout}>
                    <span className="dropdown-icon">🚪</span>
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <button 
                className="nav-btn login-btn"
                onClick={() => onNavigate('teacher-login')}
              >
                Login
              </button>
              <button 
                className="nav-btn signup-btn"
                onClick={() => onNavigate('teacher-signup')}
              >
                Sign Up
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button 
            className="mobile-menu-btn"
            onClick={() => setShowMobileMenu(!showMobileMenu)}
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {showMobileMenu && (
        <div className="mobile-menu">
          <button 
            className="mobile-nav-link"
            onClick={() => {
              setShowMobileMenu(false);
              onNavigate('home');
            }}
          >
            Home
          </button>
          <button 
            className="mobile-nav-link"
            onClick={() => {
              setShowMobileMenu(false);
              onNavigate('about');
            }}
          >
            About Us
          </button>
          <button 
            className="mobile-nav-link"
            onClick={() => {
              setShowMobileMenu(false);
              onNavigate('contact');
            }}
          >
            Contact
          </button>
          {currentUser ? (
            <>
              <button 
                className="mobile-nav-link"
                onClick={() => {
                  setShowMobileMenu(false);
                  onNavigate('profile');
                }}
              >
                My Profile
              </button>
              <button 
                className="mobile-nav-link"
                onClick={() => {
                  setShowMobileMenu(false);
                  onNavigate('settings');
                }}
              >
                Settings
              </button>
              <button 
                className="mobile-nav-link logout"
                onClick={() => {
                  setShowMobileMenu(false);
                  handleLogout();
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button 
                className="mobile-nav-link"
                onClick={() => {
                  setShowMobileMenu(false);
                  onNavigate('teacher-login');
                }}
              >
                Login
              </button>
              <button 
                className="mobile-nav-link"
                onClick={() => {
                  setShowMobileMenu(false);
                  onNavigate('teacher-signup');
                }}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;

import { useState } from 'react';

const TeacherSignupPage = ({ goToLogin, handleSignup, message }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    fullName: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    handleSignup(formData);
  };

  return (
    <div className="quiz-page">
      <div className="action-panel animate-fade-in">
        <div className="panel-header">
          <div className="panel-icon teacher-gradient">👨‍🏫</div>
          <h2>Teacher Registration</h2>
          <p className="panel-subtitle">Create your teacher account</p>
        </div>

        <form onSubmit={onSubmit} className="action-form">
          <div className="input-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              className="topic-input"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              className="topic-input"
              placeholder="Choose a username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              className="topic-input"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              className="topic-input"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              className="topic-input"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <button 
            type="submit" 
            className="submit-btn teacher-btn"
          >
            Create Account
            <span className="btn-arrow">→</span>
          </button>

          {message && (
            <div className={`message ${message.includes('✅') ? 'success' : 'error'} animate-slide-down`}>
              {message}
            </div>
          )}
        </form>

        <div className="info-box" style={{ marginTop: '1rem' }}>
          <span className="info-icon">💡</span>
          <p>Already have an account? <button onClick={goToLogin} style={{ color: '#667eea', fontWeight: 'bold', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Login here</button></p>
        </div>
      </div>
    </div>
  );
};

export default TeacherSignupPage;

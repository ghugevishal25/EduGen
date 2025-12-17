function TeacherLoginPage({ 
  goToHome,
  goToSignup, 
  teacherCredentials, 
  setTeacherCredentials, 
  handleTeacherLogin, 
  message 
}) {
  return (
    <div className="quiz-page">
      <div className="action-panel animate-fade-in">
        <button className="back-btn" onClick={goToHome}>
          ← Back to Home
        </button>
        
        <div className="panel-header">
          <div className="panel-icon teacher-gradient">🔐</div>
          <h2>Teacher Login</h2>
          <p className="panel-subtitle">Login to access quiz generation</p>
        </div>

        <form onSubmit={handleTeacherLogin} className="action-form">
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              className="topic-input"
              placeholder="Enter username"
              value={teacherCredentials.username}
              onChange={(e) => setTeacherCredentials({...teacherCredentials, username: e.target.value})}
              autoFocus
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="topic-input"
              placeholder="Enter password"
              value={teacherCredentials.password}
              onChange={(e) => setTeacherCredentials({...teacherCredentials, password: e.target.value})}
            />
          </div>

          <button 
            type="submit" 
            className="submit-btn teacher-btn"
            disabled={!teacherCredentials.username || !teacherCredentials.password}
          >
            Login
            <span className="btn-arrow">→</span>
          </button>

          {message && (
            <div className={`message ${message.includes('✅') ? 'success' : 'error'} animate-slide-down`}>
              {message}
            </div>
          )}
        </form>

        <div className="info-box">
          <span className="info-icon">💡</span>
          <p>Don't have an account? <button onClick={goToSignup} style={{ color: '#667eea', fontWeight: 'bold', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Sign up here</button></p>
        </div>
      </div>
    </div>
  );
}

export default TeacherLoginPage;

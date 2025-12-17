function HomePage({ goToQuizPage, goToCoursePage, goToPracticeQuiz }) {
  return (
    <div className="hero-section animate-fade-in">
      {/* Logo Section */}
      <div className="logo-section">
        <div className="logo-icon">🎓</div>
        <h1 className="main-title">EduGen</h1>
        <p className="main-subtitle">AI-Powered Learning Platform</p>
      </div>

      {/* Main Sections */}
      <div className="user-selection">
        <h2 className="selection-title">Choose Your Path</h2>
        
        <div className="cards-container">
          {/* Practice Quiz Section */}
          <div className="section-card practice-section animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="card-icon">🎯</div>
            <h3>Practice Quiz</h3>
            <p>Generate and practice quizzes instantly - No login needed!</p>
            <div className="section-buttons">
              <button className="role-btn practice-btn" onClick={goToPracticeQuiz}>
                ✨ Start Practice
              </button>
            </div>
          </div>

          {/* Quiz Section */}
          <div className="section-card quiz-section animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="card-icon">📝</div>
            <h3>Quiz Arena</h3>
            <p>Create or join AI-powered assessment quizzes</p>
            <div className="section-buttons">
              <button className="role-btn student-btn" onClick={() => goToQuizPage('student')}>
                👨‍🎓 Join as Student
              </button>
              <button className="role-btn teacher-btn" onClick={() => goToQuizPage('teacher')}>
                👨‍🏫 Create as Teacher
              </button>
            </div>
          </div>

          {/* Course Section */}
          <div className="section-card course-section animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="card-icon">📚</div>
            <h3>Ask Me</h3>
            <p>Generate comprehensive course outlines with AI</p>
            <div className="section-buttons">
              <button className="role-btn course-btn" onClick={goToCoursePage}>
                ✨ Build Course
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="features-grid animate-slide-up" style={{ animationDelay: '0.3s' }}>
        <div className="feature-item">
          <span className="feature-icon">⚡</span>
          <span>AI-Generated Content</span>
        </div>
        <div className="feature-item">
          <span className="feature-icon">🎯</span>
          <span>Real-time Assessment</span>
        </div>
        <div className="feature-item">
          <span className="feature-icon">📊</span>
          <span>Instant Analytics</span>
        </div>
        <div className="feature-item">
          <span className="feature-icon">🔒</span>
          <span>Secure & Private</span>
        </div>
      </div>
    </div>
  );
}

export default HomePage;

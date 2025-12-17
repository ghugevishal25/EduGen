function AboutPage({ goToHome }) {
  return (
    <div className="content-page animate-fade-in">
      <button className="back-btn" onClick={goToHome}>
        ← Back to Home
      </button>

      <div className="page-header">
        <div className="page-icon">ℹ️</div>
        <h1>About EduGen</h1>
        <p className="page-subtitle">AI-Powered Learning Platform</p>
      </div>

      <div className="content-section">
        <div className="content-card">
          <h2>🎯 Our Mission</h2>
          <p>
            EduGen is dedicated to revolutionizing education through artificial intelligence. 
            We empower teachers and students with cutting-edge AI tools to create personalized 
            learning experiences and assessments.
          </p>
        </div>

        <div className="content-card">
          <h2>✨ What We Offer</h2>
          <div className="features-list">
            <div className="feature-item">
              <span className="feature-icon">🎯</span>
              <div>
                <h3>Practice Quizzes</h3>
                <p>Generate unlimited practice quizzes on any topic without login</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📝</span>
              <div>
                <h3>Quiz Arena</h3>
                <p>Teachers can create AI-powered quizzes and students can join with codes</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📚</span>
              <div>
                <h3>Course Builder</h3>
                <p>Generate comprehensive course outlines with AI assistance</p>
              </div>
            </div>
          </div>
        </div>

        <div className="content-card">
          <h2>🚀 Our Technology</h2>
          <p>
            We leverage state-of-the-art AI models to generate high-quality educational content. 
            Our platform uses advanced natural language processing to create relevant, accurate, 
            and engaging learning materials tailored to your needs.
          </p>
        </div>

        <div className="content-card">
          <h2>👥 Who We Serve</h2>
          <div className="audience-grid">
            <div className="audience-card">
              <div className="audience-icon">👨‍🏫</div>
              <h3>Teachers</h3>
              <p>Create and manage AI-powered assessments for your students</p>
            </div>
            <div className="audience-card">
              <div className="audience-icon">👨‍🎓</div>
              <h3>Students</h3>
              <p>Join quizzes and test your knowledge with instant feedback</p>
            </div>
            <div className="audience-card">
              <div className="audience-icon">📖</div>
              <h3>Self-Learners</h3>
              <p>Practice and improve skills with unlimited AI-generated content</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AboutPage;

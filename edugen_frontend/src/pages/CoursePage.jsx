function CoursePage({
  goToHome,
  paperTopic,
  setPaperTopic,
  difficulty,
  setDifficulty,
  handleGenerateCourse,
  loading,
  message,
  course
}) {
  return (
    <div className="course-page">
      <div className="action-panel animate-fade-in">
        <button className="back-btn" onClick={goToHome}>
          ← Back to Home
        </button>
        
        <div className="panel-header">
          <div className="panel-icon course-gradient">📚</div>
          <h2>Ask Me</h2>
          <p className="panel-subtitle">AI will create a comprehensive course outline</p>
        </div>

        <form onSubmit={handleGenerateCourse} className="action-form">
          <div className="input-group">
            <label htmlFor="courseTopic">Course Topic</label>
            <input
              id="courseTopic"
              type="text"
              className="topic-input"
              placeholder="e.g., Introduction to Machine Learning"
              value={paperTopic}
              onChange={(e) => setPaperTopic(e.target.value)}
              autoFocus
            />
          </div>

          <div className="input-group">
            <label>Target Audience</label>
            <select 
              className="select-input"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>

          <button 
            type="submit" 
            className="submit-btn course-btn"
            disabled={loading || !paperTopic.trim()}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                {message || 'Generating...'}
              </>
            ) : (
              <>
                <span className="magic-icon">✨</span>
                Generate Course
              </>
            )}
          </button>
        </form>

        {course && (
          <div className="course-result">
            <div className="course-header">
              <h3>📚 {course.topic}</h3>
              <span className="pill">{course.modules?.length || 0} sections</span>
            </div>
            <div className="course-content-flow">
              {course.modules?.map((module, idx) => (
                <div key={module.id || idx} className="content-stream">
                  {/* Module Header */}
                  <div className="module-header">
                    <h3 className="module-main-title">
                      <span className="module-index">{idx + 1}.</span>
                      {module.title}
                    </h3>
                  </div>
                  
                  {/* Module Content */}
                  {module.content.split('\n').map((line, i) => {
                    const trimmed = line.trim();
                    
                    // Function to render text with bold markers
                    const renderWithBold = (text) => {
                      const parts = text.split(/(\*\*.*?\*\*)/g);
                      return parts.map((part, idx) => {
                        if (part.startsWith('**') && part.endsWith('**')) {
                          return <strong key={idx}>{part.slice(2, -2)}</strong>;
                        }
                        return part;
                      });
                    };
                    
                    // Bullet point
                    if (trimmed.startsWith('•')) {
                      return <div key={i} className="bullet-point">{renderWithBold(trimmed)}</div>;
                    }
                    // Numbered heading (e.g., "1. Title")
                    else if (/^\d+\.\s+[A-Z]/.test(trimmed)) {
                      return <h4 key={i} className="section-heading">{renderWithBold(trimmed)}</h4>;
                    }
                    // Section heading (all caps or title case without period)
                    else if (trimmed && trimmed.length < 60 && /^[A-Z]/.test(trimmed) && !trimmed.endsWith('.') && trimmed.split(' ').every(w => w[0] === w[0].toUpperCase())) {
                      return <h5 key={i} className="sub-heading">{renderWithBold(trimmed)}</h5>;
                    }
                    // Regular paragraph
                    else if (trimmed) {
                      return <p key={i} className="text-paragraph">{renderWithBold(trimmed)}</p>;
                    }
                    return null;
                  })}
                  
                  {/* Resources Section */}
                  {(module.youtube_url || module.image_url || module.diagram_url || (module.related_links && module.related_links.length > 0)) && (
                    <div className="module-resources">
                      {module.youtube_url && (
                        <a href={module.youtube_url} target="_blank" rel="noopener noreferrer" className="resource-link youtube-link">
                          <span className="resource-icon">▶️</span>
                          <span>Watch YouTube Tutorials</span>
                          <span className="external-icon">↗</span>
                        </a>
                      )}
                      {module.image_url && (
                        <a href={module.image_url} target="_blank" rel="noopener noreferrer" className="resource-link image-link">
                          <span className="resource-icon">🖼️</span>
                          <span>View Related Images</span>
                          <span className="external-icon">↗</span>
                        </a>
                      )}
                      {module.diagram_url && module.needs_diagram && (
                        <a href={module.diagram_url} target="_blank" rel="noopener noreferrer" className="resource-link diagram-link">
                          <span className="resource-icon">📊</span>
                          <span>View Diagram/Flowchart</span>
                          <span className="external-icon">↗</span>
                        </a>
                      )}
                    </div>
                  )}
                  
                  {/* Related Website Links */}
                  {module.related_links && module.related_links.length > 0 && (
                    <div className="related-links-section">
                      <h5 className="related-links-title">📚 Related Resources</h5>
                      <div className="related-links-grid">
                        {module.related_links.map((link, linkIdx) => (
                          <a 
                            key={linkIdx} 
                            href={link.url} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="related-link-card"
                          >
                            <span className="link-icon">🔗</span>
                            <span className="link-title">{link.title}</span>
                            <span className="link-external">↗</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {message && !course && (
          <div className={`message ${message.includes('✅') ? 'success' : 'info'} animate-slide-down`}>
            {message}
          </div>
        )}

        <div className="info-box">
          <span className="info-icon">💡</span>
          <p>AI will generate modules with detailed content tailored to your audience.</p>
        </div>
      </div>
    </div>
  );
}

export default CoursePage;

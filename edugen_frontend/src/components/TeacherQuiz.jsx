function TeacherQuiz({
  goToHome,
  isTeacherAuthenticated,
  setCurrentPage,
  paperTopic,
  setPaperTopic,
  difficulty,
  setDifficulty,
  handleGeneratePaper,
  loading,
  message,
  generatedQuiz
}) {
  if (!isTeacherAuthenticated) {
    return (
      <div className="action-panel animate-fade-in">
        <div className="panel-header">
          <div className="panel-icon teacher-gradient">⚠️</div>
          <h2>Authentication Required</h2>
          <p className="panel-subtitle">Please login to generate quizzes</p>
        </div>
        <button className="submit-btn teacher-btn" onClick={() => setCurrentPage('teacher-login')}>
          Go to Login
          <span className="btn-arrow">→</span>
        </button>
      </div>
    );
  }

  return (
    <div className="action-panel animate-fade-in">
      <button className="back-btn" onClick={goToHome}>
        ← Back to Home
      </button>
      
      <div className="panel-header">
        <div className="panel-icon teacher-gradient">👨‍🏫</div>
        <h2>Generate Quiz</h2>
        <p className="panel-subtitle">AI will create a customized assessment quiz</p>
      </div>

      <form onSubmit={handleGeneratePaper} className="action-form">
        <div className="input-group">
          <label htmlFor="quizTopic">Quiz Topic</label>
          <input
            id="quizTopic"
            type="text"
            className="topic-input"
            placeholder="e.g., Python Programming Basics"
            value={paperTopic}
            onChange={(e) => setPaperTopic(e.target.value)}
            autoFocus
          />
        </div>

        <div className="input-group">
          <label>Difficulty Level</label>
          <select 
            className="select-input"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
        </div>

        <button 
          type="submit" 
          className="submit-btn teacher-btn"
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
              Generate Quiz
            </>
          )}
        </button>

        {message && !generatedQuiz && (
          <div className={`message ${message.includes('✅') ? 'success' : message.includes('⏳') ? 'info' : 'error'} animate-slide-down`}>
            {message}
          </div>
        )}
      </form>

      {generatedQuiz && (
        <div className="quiz-result animate-slide-up">
          <div className="quiz-header">
            <h3>📝 {generatedQuiz.topic}</h3>
            <div className="room-code-display">
              <span className="label">Room Code:</span>
              <span className="code">{generatedQuiz.room_code}</span>
            </div>
          </div>
          
          {generatedQuiz.questions && generatedQuiz.questions.length > 0 ? (
            <div className="questions-list">
              <h4>Generated Questions ({generatedQuiz.questions.length}):</h4>
              {generatedQuiz.questions.map((q, idx) => (
                <div key={q.id} className="question-item">
                  <p className="question-text">
                    <strong>Q{idx + 1}:</strong> {q.text}
                  </p>
                  <div className="options-list">
                    <div className="option">A) {q.option_a}</div>
                    <div className="option">B) {q.option_b}</div>
                    <div className="option">C) {q.option_c}</div>
                    <div className="option">D) {q.option_d}</div>
                  </div>
                  <div className="correct-indicator">✓ Correct: {q.correct_answer}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-questions">⏳ Questions are still being generated...</p>
          )}
        </div>
      )}

      <div className="info-box">
        <span className="info-icon">🤖</span>
        <p>AI will generate unique questions tailored to your topic in seconds.</p>
      </div>
    </div>
  );
}

export default TeacherQuiz;

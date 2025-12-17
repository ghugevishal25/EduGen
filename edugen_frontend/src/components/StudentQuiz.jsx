function StudentQuiz({
  goToHome,
  paperCode,
  setPaperCode,
  handleJoinPaper,
  loading,
  message,
  joinedQuiz,
  selectedAnswers,
  setSelectedAnswers,
  showResults,
  setShowResults
}) {
  return (
    <div className="action-panel animate-fade-in">
      <button className="back-btn" onClick={goToHome}>
        ← Back to Home
      </button>
      
      <div className="panel-header">
        <div className="panel-icon student-gradient">👨‍🎓</div>
        <h2>Join Quiz</h2>
        <p className="panel-subtitle">Enter the code shared by your teacher</p>
      </div>

      <form onSubmit={handleJoinPaper} className="action-form">
        <div className="input-group">
          <label htmlFor="paperCode">Quiz Code</label>
          <input
            id="paperCode"
            type="text"
            className="code-input"
            placeholder="e.g., ABC123"
            value={paperCode}
            onChange={(e) => setPaperCode(e.target.value.toUpperCase())}
            maxLength={10}
            autoFocus
          />
        </div>

        <button 
          type="submit" 
          className="submit-btn student-btn"
          disabled={loading || !paperCode.trim()}
        >
          {loading ? (
            <>
              <span className="spinner"></span>
              Joining...
            </>
          ) : (
            <>
              Join Quiz
              <span className="btn-arrow">→</span>
            </>
          )}
        </button>

        {message && (
          <div className={`message ${message.includes('✅') ? 'success' : message.includes('⚠️') ? 'info' : 'error'} animate-slide-down`}>
            {message}
          </div>
        )}
      </form>

      {/* Display Joined Quiz Questions */}
      {joinedQuiz && (
        <div className="quiz-result animate-slide-up">
          <div className="quiz-header">
            <h3>📝 {joinedQuiz.topic}</h3>
            <div className="room-code-display">
              <span className="label">Quiz Code:</span>
              <span className="code">{joinedQuiz.room_code}</span>
            </div>
          </div>
          
          {!showResults ? (
            <>
              <div className="questions-list">
                <h4>Questions ({joinedQuiz.questions.length}):</h4>
                {joinedQuiz.questions.map((q, idx) => {
                  const selected = selectedAnswers[q.id];
                  return (
                    <div key={q.id} className="question-item">
                      <p className="question-text">
                        <strong>Q{idx + 1}:</strong> {q.text}
                      </p>
                      <div className="options-list">
                        {['A', 'B', 'C', 'D'].map(opt => (
                          <button
                            key={opt}
                            className={`option clickable ${
                              selected === opt ? 'selected' : ''
                            }`}
                            onClick={() => {
                              setSelectedAnswers(prev => ({
                                ...prev,
                                [q.id]: opt
                              }));
                            }}
                          >
                            {opt}) {q[`option_${opt.toLowerCase()}`]}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <button
                className="submit-btn student-btn"
                style={{ marginTop: '1.5rem' }}
                onClick={() => {
                  console.log('Selected answers:', selectedAnswers);
                  console.log('Questions with correct answers:', joinedQuiz.questions.map(q => ({ 
                    id: q.id, 
                    text: q.text.substring(0, 30), 
                    correct: q.correct_answer 
                  })));
                  setShowResults(true);
                }}
                disabled={Object.keys(selectedAnswers).length !== joinedQuiz.questions.length}
              >
                Submit Quiz
                <span className="btn-arrow">→</span>
              </button>
            </>
          ) : (
            <div className="quiz-results">
              <div className="score-card">
                <h3>🎯 Your Score</h3>
                <div className="score-display">
                  <span className="score">
                    {joinedQuiz.questions.filter(q => {
                      const selected = selectedAnswers[q.id];
                      const correct = q.correct_answer;
                      console.log(`Q: ${q.text.substring(0, 30)}... | Selected: "${selected}" | Correct: "${correct}" | Match: ${selected === correct}`);
                      return selected === correct;
                    }).length}
                  </span>
                  <span className="total"> / {joinedQuiz.questions.length}</span>
                </div>
                <p className="score-percentage">
                  {Math.round((joinedQuiz.questions.filter(q => selectedAnswers[q.id] === q.correct_answer).length / joinedQuiz.questions.length) * 100)}%
                </p>
              </div>
              
              <div className="questions-list">
                <h4>Review Answers:</h4>
                {joinedQuiz.questions.map((q, idx) => {
                  const selected = selectedAnswers[q.id];
                  const isCorrect = selected === q.correct_answer;
                  return (
                    <div key={q.id} className="question-item">
                      <p className="question-text">
                        <strong>Q{idx + 1}:</strong> {q.text}
                        {isCorrect ? (
                          <span className="result-badge correct">✓ Correct</span>
                        ) : (
                          <span className="result-badge incorrect">✗ Incorrect</span>
                        )}
                      </p>
                      <div className="options-list">
                        {['A', 'B', 'C', 'D'].map(opt => (
                          <div
                            key={opt}
                            className={`option ${
                              opt === q.correct_answer ? 'correct' : ''
                            } ${
                              opt === selected && opt !== q.correct_answer ? 'incorrect' : ''
                            }`}
                          >
                            {opt}) {q[`option_${opt.toLowerCase()}`]}
                            {opt === q.correct_answer && <span className="check-mark">✓</span>}
                            {opt === selected && opt !== q.correct_answer && <span className="cross-mark">✗</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <button
                className="submit-btn student-btn"
                style={{ marginTop: '1.5rem' }}
                onClick={() => {
                  setSelectedAnswers({});
                  setShowResults(false);
                }}
              >
                Retake Quiz
                <span className="btn-arrow">↻</span>
              </button>
            </div>
          )}
        </div>
      )}

      <div className="info-box">
        <span className="info-icon">💡</span>
        <p>Don't have a code? Ask your teacher to generate a new quiz.</p>
      </div>
    </div>
  );
}

export default StudentQuiz;

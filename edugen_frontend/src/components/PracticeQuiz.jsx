function PracticeQuiz({
  goToHome,
  paperTopic,
  setPaperTopic,
  difficulty,
  setDifficulty,
  handleGeneratePaper,
  loading,
  message,
  generatedQuiz,
  selectedAnswers,
  setSelectedAnswers,
  showResults,
  setShowResults
}) {
  const handleAnswerSelect = (questionId, option) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: option
    }));
  };

  const handleSubmitQuiz = () => {
    if (Object.keys(selectedAnswers).length === 0) {
      alert('Please answer at least one question before submitting.');
      return;
    }
    setShowResults(true);
  };

  const calculateScore = () => {
    if (!generatedQuiz?.questions) return { score: 0, total: 0, percentage: 0 };
    
    let correctCount = 0;
    generatedQuiz.questions.forEach(q => {
      if (selectedAnswers[q.id] === q.correct_answer) {
        correctCount++;
      }
    });
    
    const total = generatedQuiz.questions.length;
    const percentage = Math.round((correctCount / total) * 100);
    
    return { score: correctCount, total, percentage };
  };

  const handleRetry = () => {
    setSelectedAnswers({});
    setShowResults(false);
  };

  const result = showResults ? calculateScore() : null;

  return (
    <div className="action-panel animate-fade-in">
      <button className="back-btn" onClick={goToHome}>
        ← Back to Home
      </button>

      <div className="panel-header">
        <div className="panel-icon practice-gradient">🎯</div>
        <h2>Practice Quiz</h2>
        <p className="panel-subtitle">Generate and practice quizzes - No login required!</p>
      </div>

      {!generatedQuiz ? (
        <form onSubmit={handleGeneratePaper} className="action-form">
          <div className="input-group">
            <label htmlFor="topic">Quiz Topic</label>
            <input
              id="topic"
              type="text"
              className="topic-input"
              placeholder="e.g., Python Programming, World History..."
              value={paperTopic}
              onChange={(e) => setPaperTopic(e.target.value)}
              disabled={loading}
              autoFocus
            />
          </div>

          <div className="input-group">
            <label htmlFor="difficulty">Difficulty Level</label>
            <select
              id="difficulty"
              className="topic-input"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              disabled={loading}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <button 
            type="submit" 
            className="submit-btn practice-btn"
            disabled={loading || !paperTopic.trim()}
          >
            {loading ? '⏳ Generating...' : '✨ Generate Practice Quiz'}
            {!loading && <span className="btn-arrow">→</span>}
          </button>

          {message && (
            <div className={`message ${message.includes('✅') ? 'success' : 'info'} animate-slide-down`}>
              {message}
            </div>
          )}
        </form>
      ) : (
        <div className="quiz-display">
          <div className="quiz-header">
            <h3>📝 {generatedQuiz.topic}</h3>
            <p className="quiz-meta">
              {generatedQuiz.questions?.length || 0} Questions • {difficulty} Level
            </p>
          </div>

          {showResults && (
            <div className={`score-banner ${result.percentage >= 70 ? 'success' : result.percentage >= 50 ? 'warning' : 'fail'}`}>
              <div className="score-content">
                <div className="score-icon">{result.percentage >= 70 ? '🎉' : result.percentage >= 50 ? '👍' : '📚'}</div>
                <div className="score-details">
                  <h3>Quiz Complete!</h3>
                  <p className="score-text">
                    Score: {result.score}/{result.total} ({result.percentage}%)
                  </p>
                </div>
              </div>
            </div>
          )}

          {generatedQuiz.questions && generatedQuiz.questions.length > 0 ? (
            <div className="questions-list">
              {generatedQuiz.questions.map((q, index) => {
                const isAnswered = selectedAnswers[q.id] !== undefined;
                const userAnswer = selectedAnswers[q.id];
                const isCorrect = userAnswer === q.correct_answer;

                return (
                  <div key={q.id} className="question-card">
                    <div className="question-header">
                      <span className="question-number">Q{index + 1}</span>
                      {showResults && (
                        <span className={`result-badge ${isCorrect ? 'correct' : 'incorrect'}`}>
                          {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                        </span>
                      )}
                    </div>
                    <p className="question-text">{q.text}</p>
                    
                    <div className="options-grid">
                      {['A', 'B', 'C', 'D'].map(option => {
                        const optionKey = `option_${option.toLowerCase()}`;
                        const isSelected = userAnswer === option;
                        const isCorrectAnswer = showResults && q.correct_answer === option;
                        const isWrongSelection = showResults && isSelected && !isCorrect;
                        
                        return (
                          <button
                            key={option}
                            className={`option-btn ${isSelected ? 'selected' : ''} ${isCorrectAnswer ? 'correct-answer' : ''} ${isWrongSelection ? 'wrong-answer' : ''}`}
                            onClick={() => !showResults && handleAnswerSelect(q.id, option)}
                            disabled={showResults}
                          >
                            <span className="option-letter">{option}</span>
                            <span className="option-text">{q[optionKey]}</span>
                          </button>
                        );
                      })}
                    </div>

                    {showResults && q.explanation && (
                      <div className="explanation-box">
                        <strong>💡 Explanation:</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="info-box">
              <span className="info-icon">⏳</span>
              <p>Questions are being generated. Please wait...</p>
            </div>
          )}

          {generatedQuiz.questions && generatedQuiz.questions.length > 0 && (
            <div className="quiz-actions">
              {!showResults ? (
                <button className="submit-btn practice-btn" onClick={handleSubmitQuiz}>
                  Submit Quiz
                </button>
              ) : (
                <div className="result-actions">
                  <button className="submit-btn practice-btn" onClick={handleRetry}>
                    🔄 Try Again
                  </button>
                  <button className="submit-btn secondary-btn" onClick={() => {
                    setPaperTopic('');
                    handleRetry();
                    window.location.reload();
                  }}>
                    ✨ New Quiz
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="info-box">
        <span className="info-icon">💡</span>
        <p>Practice mode lets you test your knowledge instantly without any login!</p>
      </div>
    </div>
  );
}

export default PracticeQuiz;

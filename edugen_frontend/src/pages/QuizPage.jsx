import StudentQuiz from '../components/StudentQuiz';
import TeacherQuiz from '../components/TeacherQuiz';

function QuizPage({
  quizRole,
  goToHome,
  isTeacherAuthenticated,
  setCurrentPage,
  paperCode,
  setPaperCode,
  paperTopic,
  setPaperTopic,
  difficulty,
  setDifficulty,
  handleJoinPaper,
  handleGeneratePaper,
  loading,
  message,
  joinedQuiz,
  generatedQuiz,
  selectedAnswers,
  setSelectedAnswers,
  showResults,
  setShowResults
}) {
  return (
    <div className="quiz-page">
      {quizRole === 'student' ? (
        <StudentQuiz
          goToHome={goToHome}
          paperCode={paperCode}
          setPaperCode={setPaperCode}
          handleJoinPaper={handleJoinPaper}
          loading={loading}
          message={message}
          joinedQuiz={joinedQuiz}
          selectedAnswers={selectedAnswers}
          setSelectedAnswers={setSelectedAnswers}
          showResults={showResults}
          setShowResults={setShowResults}
        />
      ) : (
        <TeacherQuiz
          goToHome={goToHome}
          isTeacherAuthenticated={isTeacherAuthenticated}
          setCurrentPage={setCurrentPage}
          paperTopic={paperTopic}
          setPaperTopic={setPaperTopic}
          difficulty={difficulty}
          setDifficulty={setDifficulty}
          handleGeneratePaper={handleGeneratePaper}
          loading={loading}
          message={message}
          generatedQuiz={generatedQuiz}
        />
      )}
    </div>
  );
}

export default QuizPage;

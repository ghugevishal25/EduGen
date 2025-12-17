import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import TeacherLoginPage from './pages/TeacherLoginPage';
import TeacherSignupPage from './pages/TeacherSignupPage';
import QuizPage from './pages/QuizPage';
import CoursePage from './pages/CoursePage';
import PracticeQuiz from './components/PracticeQuiz';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

const api = axios.create({ baseURL: 'http://127.0.0.1:8000/api' });

function App() {
  const [currentPage, setCurrentPage] = useState('home'); // 'home' | 'quiz' | 'course' | 'practice' | 'teacher-login'
  const [quizRole, setQuizRole] = useState(null); // 'student' | 'teacher'
  const [paperCode, setPaperCode] = useState('');
  const [paperTopic, setPaperTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [questionCount, setQuestionCount] = useState('10');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [course, setCourse] = useState(null);
  const [generatedQuiz, setGeneratedQuiz] = useState(null); // Store generated quiz with questions
  const [joinedQuiz, setJoinedQuiz] = useState(null); // Store quiz student joined
  const [selectedAnswers, setSelectedAnswers] = useState({}); // Track student's selected answers {questionId: 'A'|'B'|'C'|'D'}
  const [showResults, setShowResults] = useState(false); // Show score after submission
  const [isTeacherAuthenticated, setIsTeacherAuthenticated] = useState(false); // Teacher auth state
  const [teacherCredentials, setTeacherCredentials] = useState({ username: '', password: '' });
  const [teacherToken, setTeacherToken] = useState(''); // Teacher authentication token
  const [currentUser, setCurrentUser] = useState(null); // Store logged-in user info

  // Load user from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem('teacherToken');
    const username = localStorage.getItem('teacherUsername');
    const email = localStorage.getItem('teacherEmail');
    const fullName = localStorage.getItem('teacherFullName');
    
    if (token && username) {
      setTeacherToken(token);
      setIsTeacherAuthenticated(true);
      setCurrentUser({ username, email, full_name: fullName });
    }
  }, []);
  
  // Practice quiz states
  const [practiceQuiz, setPracticeQuiz] = useState(null);
  const [practiceAnswers, setPracticeAnswers] = useState({});
  const [practiceShowResults, setPracticeShowResults] = useState(false);
  const [practiceTopic, setPracticeTopic] = useState('');
  const [practiceDifficulty, setPracticeDifficulty] = useState('Beginner');

  const handleJoinPaper = async (e) => {
    e.preventDefault();
    if (!paperCode.trim()) return;
    setLoading(true);
    setMessage('');
    setJoinedQuiz(null);
    
    try {
      const response = await api.get(`/quizzes/${paperCode}/`);
      const quizData = response.data;
      
      if (quizData.questions && quizData.questions.length > 0) {
        console.log('Quiz data received:', quizData);
        console.log('First question:', quizData.questions[0]);
        setJoinedQuiz(quizData);
        setSelectedAnswers({});
        setShowResults(false);
        setMessage(`✅ Successfully joined: ${quizData.topic}`);
      } else {
        setMessage('⚠️ Quiz found but questions are still being generated. Try again in a moment.');
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setMessage('❌ Invalid quiz code. Please check and try again.');
      } else {
        setMessage('❌ Failed to join quiz. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePaper = async (e) => {
    e.preventDefault();
    if (!paperTopic.trim()) return;
    setLoading(true);
    setMessage('');
    setGeneratedQuiz(null);
    
    try {
      // Generate a random room code
      const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      
      const quizData = {
        topic: paperTopic,
        room_code: roomCode
      };
      
      // Add teacher username if authenticated
      if (currentUser?.username) {
        quizData.teacher_username = currentUser.username;
      }
      
      const response = await api.post('/quizzes/', quizData);
      
      setMessage('⏳ Generating questions with AI...');
      // Poll for questions to be generated using room_code
      pollForQuizQuestions(response.data.room_code);
    } catch (err) {
      setMessage('❌ Failed to generate quiz. Please try again.');
      setLoading(false);
    }
  };

  const handleGenerateCourse = async (e) => {
    e.preventDefault();
    if (!paperTopic.trim()) return;
    setLoading(true);
    setCourse(null);
    setMessage('Generating course outline...');
    
    try {
      const response = await api.post('/courses/', { 
        topic: paperTopic, 
        target_audience: difficulty 
      });
      pollForCourseCompletion(response.data.id);
    } catch (err) {
      setMessage(' Failed to generate course. Please try again.');
      setLoading(false);
    }
  };

  const pollForQuizQuestions = (roomCode) => {
    let attempts = 0;
    const maxAttempts = 30; // 45 seconds max (increased for rate limits)
    
    const interval = setInterval(async () => {
      attempts++;
      try {
        const response = await api.get(`/quizzes/${roomCode}/`);
        const data = response.data;
        
        // Check if questions have been generated
        if (data.questions && data.questions.length > 0) {
          clearInterval(interval);
          setGeneratedQuiz(data);
          setMessage(`✅ Quiz generated! Room Code: ${data.room_code}`);
          setLoading(false);
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          setMessage('⚠️ Generation taking longer than expected. Check back in a moment with code: ' + data.room_code);
          setGeneratedQuiz(data);
          setLoading(false);
        } else if (attempts === 10) {
          setMessage('⏳ AI is working on it... This may take up to a minute due to API rate limits.');
        }
      } catch (err) {
        clearInterval(interval);
        setMessage('❌ Failed to fetch quiz. Please try again.');
        setLoading(false);
      }
    }, 1500);
  };

  const pollForCourseCompletion = (courseId) => {
    let pollAttempts = 0;
    const interval = setInterval(async () => {
      pollAttempts++;
      try {
        const response = await api.get(`/courses/${courseId}/`);
        const data = response.data;
        setMessage(data.status ?? 'Processing...');
        if (data.status === 'completed') {
          clearInterval(interval);
          setCourse(data);
          setMessage('✅ Course generated successfully!');
          setLoading(false);
        }
        if (data.status === 'failed') {
          clearInterval(interval);
          setMessage('❌ Generation failed. Please retry.');
          setLoading(false);
        }
        if (pollAttempts === 15 && data.status === 'processing') {
          setMessage('⏳ AI is working hard... This may take up to a minute due to API rate limits.');
        }
      } catch (err) {
        clearInterval(interval);
        setMessage('❌ Lost connection. Please try again.');
        setLoading(false);
      }
    }, 1500);
  };

  const handleTeacherSignup = async (formData) => {
    try {
      const response = await api.post('/teachers/signup/', {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        full_name: formData.fullName
      });
      
      setMessage('✅ Account created! Please login.');
      setTimeout(() => {
        setCurrentPage('teacher-login');
        setMessage('');
      }, 2000);
    } catch (err) {
      setMessage('❌ ' + (err.response?.data?.error || 'Signup failed. Username or email may already exist.'));
    }
  };

  const handleTeacherLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/teachers/login/', {
        username: teacherCredentials.username,
        password: teacherCredentials.password
      });
      
      setTeacherToken(response.data.token);
      localStorage.setItem('teacherToken', response.data.token);
      localStorage.setItem('teacherUsername', response.data.username);
      localStorage.setItem('teacherEmail', response.data.email);
      localStorage.setItem('teacherFullName', response.data.full_name);
      setIsTeacherAuthenticated(true);
      setCurrentUser({
        username: response.data.username,
        email: response.data.email,
        full_name: response.data.full_name
      });
      
      // Redirect to quiz page if they were trying to create a quiz
      if (quizRole === 'teacher') {
        setCurrentPage('quiz');
      } else {
        setCurrentPage('home');
      }
      
      setMessage('✅ Login successful!');
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      console.error('Login error:', err.response?.data);
      const errorMsg = err.response?.data?.error || 'Invalid credentials. Please try again.';
      setMessage('❌ ' + errorMsg);
    }
  };

  const goToQuizPage = (role) => {
    if (role === 'teacher') {
      // Redirect to login page for teachers
      setCurrentPage('teacher-login');
      setQuizRole('teacher');
    } else {
      // Students go directly to quiz page
      setCurrentPage('quiz');
      setQuizRole('student');
    }
    setPaperCode('');
    setPaperTopic('');
    setMessage('');
    setGeneratedQuiz(null);
    setJoinedQuiz(null);
  };

  const goToCoursePage = () => {
    setCurrentPage('course');
    setPaperTopic('');
    setMessage('');
    setCourse(null);
  };

  const goToPracticeQuiz = () => {
    setCurrentPage('practice');
    setPracticeTopic('');
    setMessage('');
    setPracticeQuiz(null);
    setPracticeAnswers({});
    setPracticeShowResults(false);
  };

  const handlePracticeGenerate = async (e) => {
    e.preventDefault();
    if (!practiceTopic.trim()) return;
    setLoading(true);
    setMessage('');
    setPracticeQuiz(null);
    
    try {
      // Generate a random room code
      const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      
      const response = await api.post('/quizzes/', { 
        topic: practiceTopic,
        room_code: roomCode
      });
      
      setMessage('⏳ Generating practice questions with AI...');
      // Poll for questions to be generated
      pollForPracticeQuizQuestions(response.data.room_code);
    } catch (err) {
      setMessage('❌ Failed to generate practice quiz. Please try again.');
      setLoading(false);
    }
  };

  const pollForPracticeQuizQuestions = (roomCode) => {
    let attempts = 0;
    const maxAttempts = 30;
    
    const interval = setInterval(async () => {
      attempts++;
      try {
        const response = await api.get(`/quizzes/${roomCode}/`);
        const data = response.data;
        
        if (data.questions && data.questions.length > 0) {
          clearInterval(interval);
          setPracticeQuiz(data);
          setMessage(`✅ Practice quiz ready! ${data.questions.length} questions generated.`);
          setLoading(false);
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          setMessage('⚠️ Generation taking longer than expected. Please try again.');
          setLoading(false);
        } else if (attempts === 10) {
          setMessage('⏳ AI is working on it... This may take up to a minute.');
        }
      } catch (err) {
        clearInterval(interval);
        setMessage('❌ Failed to fetch quiz. Please try again.');
        setLoading(false);
      }
    }, 1500);
  };

  const goToHome = () => {
    setCurrentPage('home');
    setQuizRole(null);
    setPaperCode('');
    setPaperTopic('');
    setMessage('');
    setCourse(null);
    setGeneratedQuiz(null);
    setJoinedQuiz(null);
    setPracticeQuiz(null);
    setPracticeAnswers({});
    setPracticeShowResults(false);
  };

  const handleLogout = () => {
    setIsTeacherAuthenticated(false);
    setCurrentUser(null);
    setTeacherCredentials({ username: '', password: '' });
    setTeacherToken('');
    localStorage.removeItem('teacherToken');
    localStorage.removeItem('teacherUsername');
    localStorage.removeItem('teacherEmail');
    localStorage.removeItem('teacherFullName');
    setCurrentPage('home');
    setMessage('');
  };

  const handleNavigate = (page) => {
    setCurrentPage(page);
    setMessage('');
  };

  const goToSignup = () => {
    setCurrentPage('teacher-signup');
    setMessage('');
  };

  const goToLogin = () => {
    setCurrentPage('teacher-login');
    setMessage('');
  };

  return (
    <div className="landing-container">
      {/* Navbar */}
      <Navbar 
        currentUser={currentUser}
        onLogout={handleLogout}
        onNavigate={handleNavigate}
        currentPage={currentPage}
      />

      {/* Animated Background Elements */}
      <div className="bg-orb orb-1"></div>
      <div className="bg-orb orb-2"></div>
      <div className="bg-orb orb-3"></div>

      {/* Main Content */}
      <div className="landing-content">
        {currentPage === 'home' ? (
          <HomePage goToQuizPage={goToQuizPage} goToCoursePage={goToCoursePage} goToPracticeQuiz={goToPracticeQuiz} />
        ) : currentPage === 'about' ? (
          <AboutPage goToHome={goToHome} />
        ) : currentPage === 'contact' ? (
          <ContactPage goToHome={goToHome} />
        ) : currentPage === 'profile' ? (
          <ProfilePage goToHome={goToHome} currentUser={currentUser} />
        ) : currentPage === 'settings' ? (
          <SettingsPage goToHome={goToHome} currentUser={currentUser} />
        ) : currentPage === 'teacher-signup' ? (
          <TeacherSignupPage
            goToLogin={goToLogin}
            handleSignup={handleTeacherSignup}
            message={message}
          />
        ) : currentPage === 'teacher-login' ? (
          <TeacherLoginPage
            goToHome={goToHome}
            goToSignup={goToSignup}
            teacherCredentials={teacherCredentials}
            setTeacherCredentials={setTeacherCredentials}
            handleTeacherLogin={handleTeacherLogin}
            message={message}
          />
        ) : currentPage === 'practice' ? (
          <PracticeQuiz
            goToHome={goToHome}
            paperTopic={practiceTopic}
            setPaperTopic={setPracticeTopic}
            difficulty={practiceDifficulty}
            setDifficulty={setPracticeDifficulty}
            handleGeneratePaper={handlePracticeGenerate}
            loading={loading}
            message={message}
            generatedQuiz={practiceQuiz}
            selectedAnswers={practiceAnswers}
            setSelectedAnswers={setPracticeAnswers}
            showResults={practiceShowResults}
            setShowResults={setPracticeShowResults}
          />
        ) : currentPage === 'quiz' ? (
          <QuizPage
            quizRole={quizRole}
            goToHome={goToHome}
            isTeacherAuthenticated={isTeacherAuthenticated}
            setCurrentPage={setCurrentPage}
            paperCode={paperCode}
            setPaperCode={setPaperCode}
            paperTopic={paperTopic}
            setPaperTopic={setPaperTopic}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            handleJoinPaper={handleJoinPaper}
            handleGeneratePaper={handleGeneratePaper}
            loading={loading}
            message={message}
            joinedQuiz={joinedQuiz}
            generatedQuiz={generatedQuiz}
            selectedAnswers={selectedAnswers}
            setSelectedAnswers={setSelectedAnswers}
            showResults={showResults}
            setShowResults={setShowResults}
          />
        ) : (
          <CoursePage
            goToHome={goToHome}
            paperTopic={paperTopic}
            setPaperTopic={setPaperTopic}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            handleGenerateCourse={handleGenerateCourse}
            loading={loading}
            message={message}
            course={course}
          />
        )}
      </div>

      {/* Footer */}
      <footer className="landing-footer">
        <p>Powered by AI • EduGen © 2025</p>
      </footer>
    </div>
  );
}

export default App;


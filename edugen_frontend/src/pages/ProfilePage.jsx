import { useState, useEffect } from 'react';
import axios from 'axios';

const api = axios.create({ baseURL: 'http://127.0.0.1:8000/api' });

function ProfilePage({ goToHome, currentUser }) {
  const [stats, setStats] = useState({
    quizzes_created: 0,
    students_reached: 0,
    questions_generated: 0
  });
  const [quizHistory, setQuizHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser?.username) {
      fetchTeacherStats();
      fetchQuizHistory();
    }
  }, [currentUser]);

  const fetchTeacherStats = async () => {
    try {
      const response = await api.get(`/teachers/${currentUser.username}/stats/`);
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const fetchQuizHistory = async () => {
    try {
      const response = await api.get(`/teachers/${currentUser.username}/quiz-history/`);
      const data = response.data;
      setStats({
        quizzes_created: data.total_quizzes || 0,
        students_reached: data.quizzes?.reduce((sum, quiz) => sum + quiz.total_students, 0) || 0,
        questions_generated: data.quizzes?.reduce((sum, quiz) => sum + quiz.question_count, 0) || 0
      });
      setQuizHistory(data.quizzes || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching quiz history:', err);
      setLoading(false);
    }
  };

  return (
    <div className="content-page animate-fade-in">
      <button className="back-btn" onClick={goToHome}>
        ← Back to Home
      </button>

      <div className="page-header">
        <div className="page-icon">👤</div>
        <h1>My Profile</h1>
        <p className="page-subtitle">Your account information</p>
      </div>

      <div className="content-section">
        <div className="profile-container">
          <div className="profile-card">
            <div className="profile-avatar-large">
              {currentUser?.username?.charAt(0).toUpperCase() || currentUser?.full_name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <h2>{currentUser?.full_name || currentUser?.username || 'User'}</h2>
            <p className="profile-role">Teacher Account</p>
          </div>

          <div className="profile-details">
            <div className="detail-card">
              <div className="detail-icon">👤</div>
              <div className="detail-info">
                <label>Username</label>
                <p>{currentUser?.username || 'N/A'}</p>
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-icon">✉️</div>
              <div className="detail-info">
                <label>Email</label>
                <p>{currentUser?.email || 'N/A'}</p>
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-icon">📝</div>
              <div className="detail-info">
                <label>Full Name</label>
                <p>{currentUser?.full_name || 'N/A'}</p>
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-icon">📅</div>
              <div className="detail-info">
                <label>Member Since</label>
                <p>{currentUser?.created_at ? new Date(currentUser.created_at).toLocaleDateString() : 'N/A'}</p>
              </div>
            </div>
          </div>

          <div className="profile-stats">
            <h3>Your Activity</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📝</div>
                <div className="stat-number">{stats.quizzes_created}</div>
                <div className="stat-label">Quizzes Created</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-number">{stats.students_reached}</div>
                <div className="stat-label">Students Reached</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">❓</div>
                <div className="stat-number">{stats.questions_generated}</div>
                <div className="stat-label">Questions Generated</div>
              </div>
            </div>
          </div>

          {quizHistory.length > 0 && (
            <div className="quiz-history-section">
              <h3>Quiz History</h3>
              <div className="quiz-history-list">
                {quizHistory.map(quiz => (
                  <div key={quiz.id} className="history-card">
                    <div className="history-header">
                      <div>
                        <h4>{quiz.topic}</h4>
                        <span className="room-code-badge">{quiz.room_code}</span>
                      </div>
                      <span className="quiz-date">
                        {new Date(quiz.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="history-stats">
                      <div className="history-stat">
                        <span className="stat-icon">❓</span>
                        <span>{quiz.question_count} Questions</span>
                      </div>
                      <div className="history-stat">
                        <span className="stat-icon">👥</span>
                        <span>{quiz.total_students} Students</span>
                      </div>
                      <div className="history-stat">
                        <span className="stat-icon">📊</span>
                        <span>{quiz.average_score}% Avg Score</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {loading && <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Loading history...</p>}
          {!loading && quizHistory.length === 0 && (
            <div className="info-box">
              <span className="info-icon">💡</span>
              <p>No quizzes created yet. Create your first quiz to see it here!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;

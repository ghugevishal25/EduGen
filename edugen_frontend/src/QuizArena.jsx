import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const api = axios.create({ baseURL: 'http://127.0.0.1:8000/api' });

const QuizArena = () => {
  const [role, setRole] = useState('student');
  const [roomCode, setRoomCode] = useState('');
  const [topic, setTopic] = useState('');
  const [joined, setJoined] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  
  // --- NEW: GAME STATE ---
  const [score, setScore] = useState(0);
  const [answeredState, setAnsweredState] = useState({}); // Tracks which questions are answered

  // WebSocket State
  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState('');
  const socketRef = useRef(null);

  // --- TEACHER: CREATE QUIZ ---
  const createQuiz = async () => {
    if (!topic || !roomCode) return alert("Please fill in all fields");
    setLoading(true);
    setStatusMsg("AI is generating questions...");

    try {
      await api.post('/quizzes/', { topic, room_code: roomCode });
      const interval = setInterval(async () => {
        try {
          const res = await api.get(`/quizzes/${roomCode}/`);
          if (res.data.questions && res.data.questions.length > 0) {
            clearInterval(interval);
            setQuestions(res.data.questions);
            setLoading(false);
            connectWebSocket(); 
          }
        } catch (e) { console.log("Polling..."); }
      }, 2000);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  // --- STUDENT: JOIN QUIZ ---
  const joinQuiz = async () => {
    if (!roomCode) return;
    setLoading(true);
    try {
      const res = await api.get(`/quizzes/${roomCode}/`);
      setQuestions(res.data.questions || []);
      connectWebSocket();
      setLoading(false);
    } catch (error) {
      alert("Room not found!");
      setLoading(false);
    }
  };

  // --- WEBSOCKET ---
  const connectWebSocket = () => {
    const wsUrl = `ws://127.0.0.1:8000/ws/quiz/${roomCode}/`;
    socketRef.current = new WebSocket(wsUrl);
    socketRef.current.onopen = () => {
      setJoined(true);
      addMessage("System", `Joined Room ${roomCode}`);
    };
    socketRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      addMessage(data.sender, data.message);
    };
  };

  const sendMessage = () => {
    if (socketRef.current && inputMsg) {
      socketRef.current.send(JSON.stringify({ type: role, content: inputMsg }));
      setInputMsg('');
    }
  };

  const addMessage = (sender, text) => {
    setMessages(prev => [...prev, { sender, text, id: Date.now() }]);
  };

  // --- NEW: HANDLE ANSWER CLICK ---
  const handleAnswerClick = (questionId, selectedOption, correctOption) => {
    // If already answered this question, do nothing
    if (answeredState[questionId]) return;

    const isCorrect = selectedOption === correctOption;
    
    // Update Score
    if (isCorrect) setScore(prev => prev + 10);

    // Save state (so we know this question is done and if it was right/wrong)
    setAnsweredState(prev => ({
      ...prev,
      [questionId]: { selected: selectedOption, isCorrect: isCorrect }
    }));
  };

  // Helper to determine button color based on state
  const getButtonColor = (qId, optionKey, correctKey) => {
    const state = answeredState[qId];
    
    // 1. Not answered yet? Default white
    if (!state) return "bg-white hover:bg-gray-100";

    // 2. Is this the Correct Answer? Always show Green if answered
    if (optionKey === correctKey) return "bg-green-500 text-white border-green-600";

    // 3. Did user pick this WRONG answer? Show Red
    if (state.selected === optionKey && !state.isCorrect) return "bg-red-500 text-white border-red-600";

    // 4. Otherwise, fade it out
    return "bg-gray-100 text-gray-400";
  };

  return (
    <div className="max-w-6xl mx-auto bg-white p-6 rounded-lg shadow-lg mt-8 min-h-screen">
      
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <div>
          <h2 className="text-3xl font-bold text-purple-600">🎮 Live Quiz Arena</h2>
          {joined && <p className="text-gray-500">Room: <span className="font-bold uppercase">{roomCode}</span></p>}
        </div>
        
        {joined && (
          <div className="bg-yellow-100 px-6 py-2 rounded-lg border border-yellow-400">
             <span className="text-xl font-bold text-yellow-800">Score: {score}</span>
          </div>
        )}

        <div className="flex gap-2 bg-gray-100 p-1 rounded">
          <button onClick={() => setRole('student')} className={`px-4 py-2 rounded ${role === 'student' ? 'bg-white shadow text-purple-600' : 'text-gray-500'}`}>Student</button>
          <button onClick={() => setRole('teacher')} className={`px-4 py-2 rounded ${role === 'teacher' ? 'bg-white shadow text-purple-600' : 'text-gray-500'}`}>Teacher</button>
        </div>
      </div>

      {!joined ? (
        // === LOBBY ===
        <div className="max-w-md mx-auto mt-10">
          {role === 'teacher' ? (
            <div className="space-y-4">
              <h3 className="text-xl font-bold">Create New Quiz</h3>
              <input className="w-full p-3 border rounded" placeholder="Topic" value={topic} onChange={e => setTopic(e.target.value)} />
              <input className="w-full p-3 border rounded uppercase" placeholder="Room Code" value={roomCode} onChange={e => setRoomCode(e.target.value)} />
              <button onClick={createQuiz} disabled={loading} className="w-full bg-purple-600 text-white p-3 rounded font-bold hover:bg-purple-700">
                {loading ? statusMsg : 'Create & Generate 🤖'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-xl font-bold">Join Quiz</h3>
              <input className="w-full p-3 border rounded uppercase" placeholder="Room Code" value={roomCode} onChange={e => setRoomCode(e.target.value)} />
              <button onClick={joinQuiz} className="w-full bg-blue-600 text-white p-3 rounded font-bold hover:bg-blue-700">Join Room</button>
            </div>
          )}
        </div>
      ) : (
        // === GAME PLAY ===
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* QUESTIONS LIST */}
          <div className="lg:col-span-2 space-y-6">
            {questions.map((q, idx) => (
              <div key={q.id} className="bg-slate-50 p-6 rounded-xl border shadow-sm">
                <h3 className="font-bold text-lg mb-4 text-gray-800">{idx + 1}. {q.text}</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {['A', 'B', 'C', 'D'].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handleAnswerClick(q.id, opt, q.correct_answer)}
                      disabled={!!answeredState[q.id]} // Disable after answering
                      className={`p-4 rounded-lg text-left transition-all border-2 ${getButtonColor(q.id, opt, q.correct_answer)}`}
                    >
                      <span className="font-bold mr-2">{opt}:</span> 
                      {opt === 'A' ? q.option_a : opt === 'B' ? q.option_b : opt === 'C' ? q.option_c : q.option_d}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* CHAT BOX */}
          <div className="border rounded-xl h-[500px] flex flex-col bg-white shadow-lg sticky top-4">
            <div className="p-3 border-b bg-purple-50 rounded-t-xl font-bold text-purple-700">💬 Live Chat</div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages.map((m, i) => (
                <div key={i} className={`text-sm p-2 rounded ${m.sender === role ? 'bg-blue-100 ml-8' : 'bg-white border mr-8'}`}>
                  <span className="font-bold text-xs block text-gray-500 mb-1">{m.sender}</span>
                  {m.text}
                </div>
              ))}
            </div>
            <div className="p-3 border-t bg-white rounded-b-xl flex gap-2">
              <input 
                className="flex-1 border rounded-lg p-2 outline-none focus:ring-2 focus:ring-purple-500" 
                value={inputMsg} onChange={e => setInputMsg(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
              />
              <button onClick={sendMessage} className="bg-purple-600 text-white px-4 rounded-lg font-bold">Send</button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default QuizArena;
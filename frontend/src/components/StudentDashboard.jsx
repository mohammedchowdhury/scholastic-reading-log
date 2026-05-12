import React, { useState, useEffect, useRef } from 'react';
import api from '../api';

function StudentDashboard({ user }) {
  const [assignments, setAssignments] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('active'); // 'active' or 'history'
  const [activeTimer, setActiveTimer] = useState(null); // { assignmentId, elapsedSeconds }
  const timerRef = useRef(null);

  useEffect(() => {
    fetchData();
    return () => clearInterval(timerRef.current);
  }, []);

  const fetchData = async () => {
    try {
      const [assignmentsRes, booksRes] = await Promise.all([
        api.get(`/assignments/student/${user.id}`),
        api.get('/assignments/books')
      ]);
      setAssignments(assignmentsRes.data);
      setBooks(booksRes.data);
    } catch (err) {
      console.error('Error fetching student data', err);
    } finally {
      setLoading(false);
    }
  };

  const startTimer = (assignmentId) => {
    if (activeTimer) {
      alert("Please end your current reading session first.");
      return;
    }
    setActiveTimer({ assignmentId, elapsedSeconds: 0 });
    timerRef.current = setInterval(() => {
      setActiveTimer(prev => ({ ...prev, elapsedSeconds: prev.elapsedSeconds + 1 }));
    }, 1000);
  };

  const stopTimer = async () => {
    const { assignmentId, elapsedSeconds } = activeTimer;
    clearInterval(timerRef.current);
    setActiveTimer(null);

    if (elapsedSeconds > 0) {
      try {
        await api.post('/assignments/update-seconds', {
          assignmentId,
          seconds: elapsedSeconds
        });
        fetchData();
      } catch (err) {
        console.error('Error updating time', err);
      }
    }
  };

  const handleComplete = async (assignmentId) => {
    try {
      await api.post(`/assignments/complete/${assignmentId}`);
      fetchData();
    } catch (err) {
      console.error('Error completing assignment', err);
    }
  };

  const getBookTitleByAssignmentId = (assignmentId) => {
    const assignment = assignments.find(a => a.id === assignmentId);
    if (!assignment) return 'Unknown Book';
    return books.find(b => b.id === assignment.bookId)?.title || 'Unknown Book';
  };

  const getBookTitleByBookId = (bookId) => {
    return books.find(b => b.id === bookId)?.title || 'Unknown Book';
  };

  const formatDuration = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const parts = [];
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0 || hours > 0) parts.push(`${minutes}m`);
    parts.push(`${seconds}s`);

    return parts.join(' ');
  };

  if (loading) return <div className="container">Loading assignments...</div>;

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ margin: 0 }}>{view === 'active' ? 'My Reading Assignments' : 'My Completed Books'}</h2>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.25rem', borderRadius: '0.5rem' }}>
            <button 
              onClick={() => setView('active')}
              style={{ 
                padding: '0.5rem 1rem', 
                borderRadius: '0.4rem', 
                border: 'none', 
                background: view === 'active' ? 'var(--primary)' : 'transparent',
                color: 'white',
                cursor: 'pointer',
                fontSize: '0.875rem'
              }}
            >
              Active
            </button>
            <button 
              onClick={() => setView('history')}
              style={{ 
                padding: '0.5rem 1rem', 
                borderRadius: '0.4rem', 
                border: 'none', 
                background: view === 'history' ? 'var(--primary)' : 'transparent',
                color: 'white',
                cursor: 'pointer',
                fontSize: '0.875rem'
              }}
            >
              Completed
            </button>
          </div>

          {activeTimer && (
            <div className="glass-card" style={{ padding: '0.5rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(99, 102, 241, 0.2)', border: '1px solid var(--primary)' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--error)', animation: 'pulse 1.5s infinite' }}></div>
              <span style={{ fontWeight: 'bold' }}>Reading: {getBookTitleByAssignmentId(activeTimer.assignmentId)}</span>
              <span style={{ fontFamily: 'monospace', fontSize: '1.2rem' }}>{formatDuration(activeTimer.elapsedSeconds)}</span>
              <button className="btn-primary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem', background: 'var(--error)' }} onClick={stopTimer}>Stop Session</button>
            </div>
          )}
        </div>
      </div>
      
      {assignments.filter(a => view === 'active' ? a.status !== 'COMPLETED' : a.status === 'COMPLETED').length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>
            {view === 'active' ? 'No active assignments yet. Great time to pick up a book!' : 'You haven\'t completed any books yet. Keep reading!'}
          </p>
        </div>
      ) : (
        <div className="grid">
          {assignments
            .filter(a => view === 'active' ? a.status !== 'COMPLETED' : a.status === 'COMPLETED')
            .map((assignment) => (
            <div key={assignment.id} className="glass-card" style={{ 
              borderLeft: assignment.status === 'COMPLETED' ? '4px solid var(--accent)' : '4px solid var(--primary)',
              opacity: (activeTimer && activeTimer.assignmentId !== assignment.id) ? 0.6 : 1,
              transition: 'all 0.3s'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>{getBookTitleByBookId(assignment.bookId)}</h3>
                <span className={`badge ${assignment.status === 'COMPLETED' ? 'badge-teacher' : 'badge-student'}`}>
                  {assignment.status}
                </span>
              </div>
              
              <div style={{ margin: '1rem 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <p>Due Date: {new Date(assignment.dueDate).toLocaleDateString()}</p>
                <p>Total Time Read: <strong>{formatDuration(assignment.secondsRead)}</strong></p>
              </div>

              {assignment.status !== 'COMPLETED' && (
                <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                  {!activeTimer && (
                    <button 
                      className="btn-primary" 
                      style={{ flex: 1, background: 'var(--primary)' }}
                      onClick={() => startTimer(assignment.id)}
                    >
                      Start Reading
                    </button>
                  )}
                  {activeTimer && activeTimer.assignmentId === assignment.id && (
                    <button 
                      className="btn-primary" 
                      style={{ flex: 1, background: 'var(--error)' }}
                      onClick={stopTimer}
                    >
                      End Session
                    </button>
                  )}
                  <button 
                    className="btn-primary" 
                    style={{ 
                      flex: 1, 
                      background: 'var(--accent)', 
                      opacity: assignment.secondsRead > 0 ? 1 : 0.5,
                      cursor: assignment.secondsRead > 0 ? 'pointer' : 'not-allowed'
                    }}
                    onClick={() => handleComplete(assignment.id)}
                    disabled={assignment.secondsRead === 0 || (activeTimer && activeTimer.assignmentId === assignment.id)}
                    title={assignment.secondsRead === 0 ? "You must read before completing!" : ""}
                  >
                    Mark as Completed
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.3; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export default StudentDashboard;

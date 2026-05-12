import React, { useState, useEffect } from 'react';
import api from '../api';

function TeacherDashboard({ user }) {
  const [students, setStudents] = useState([]);
  const [books, setBooks] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedBook, setSelectedBook] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('active'); // 'active' or 'history'

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, booksRes, assignmentsRes] = await Promise.all([
        api.get('/assignments/students'),
        api.get('/assignments/books'),
        api.get('/assignments/all')
      ]);
      setStudents(studentsRes.data);
      setBooks(booksRes.data);
      setAssignments(assignmentsRes.data);
    } catch (err) {
      console.error('Error fetching teacher data', err);
    } finally {
      setLoading(false);
    }
  };

  const [error, setError] = useState('');

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/assignments/create', {
        studentId: selectedStudent,
        bookId: selectedBook,
        dueDate
      });
      setSelectedStudent('');
      setSelectedBook('');
      setDueDate('');
      fetchData();
    } catch (err) {
      setError(err.response?.data || 'Error creating assignment');
    }
  };

  const handleDelete = async (assignmentId) => {
    if (window.confirm('Are you sure you want to delete this assignment?')) {
      try {
        await api.delete(`/assignments/${assignmentId}`);
        fetchData();
      } catch (err) {
        console.error('Error deleting assignment', err);
      }
    }
  };

  const getStudentName = (id) => students.find(s => s.id === id)?.name || 'Unknown';
  const getBookTitle = (id) => books.find(b => b.id === id)?.title || 'Unknown';

  const formatDuration = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const parts = [];
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0 || hours > 0) parts.push(`${minutes}m`);
    parts.push(`${seconds}s`);

    return parts.join(' ') || '0s';
  };

  const [newBookTitle, setNewBookTitle] = useState('');
  const [newBookAuthor, setNewBookAuthor] = useState('');

  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      await api.post('/assignments/books', { title: newBookTitle, author: newBookAuthor });
      setNewBookTitle('');
      setNewBookAuthor('');
      fetchData(); // Refresh book list
      alert('Book added successfully!');
    } catch (err) {
      console.error('Error adding book', err);
      alert('Error adding book: ' + (err.response?.data || err.message));
    }
  };

  const isStudentAssigned = (studentId) => {
    return assignments.some(a => a.studentId === studentId && a.status !== 'COMPLETED');
  };

  if (loading) return <div className="container">Loading dashboard...</div>;

  return (
    <div className="grid" style={{ gridTemplateColumns: '1fr 2fr' }}>
      <div>
        <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
          <h3>Add a New Book</h3>
          <form onSubmit={handleAddBook}>
            <div className="form-group">
              <label>Title</label>
              <input 
                type="text" 
                className="input-field" 
                value={newBookTitle}
                onChange={(e) => setNewBookTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Author</label>
              <input 
                type="text" 
                className="input-field" 
                value={newBookAuthor}
                onChange={(e) => setNewBookAuthor(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary" style={{ width: '100%', background: 'var(--accent)' }}>Add Book</button>
          </form>
        </div>

        <div className="glass-card">
          <h3>Assign a Book</h3>
        <form onSubmit={handleCreateAssignment}>
          <div className="form-group">
            <label>Student</label>
            <select 
              className="input-field" 
              value={selectedStudent} 
              onChange={(e) => setSelectedStudent(e.target.value)}
              required
            >
              <option value="">Select Student</option>
              {students.map(s => {
                const assigned = isStudentAssigned(s.id);
                return (
                  <option key={s.id} value={s.id} disabled={assigned}>
                    {s.name} {assigned ? '✓ (Assigned)' : ''}
                  </option>
                );
              })}
            </select>
          </div>
          <div className="form-group">
            <label>Book</label>
            <select 
              className="input-field" 
              value={selectedBook} 
              onChange={(e) => setSelectedBook(e.target.value)}
              required
            >
              <option value="">Select Book</option>
              {books.map(b => <option key={b.id} value={b.id}>{b.title} ({b.author})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Due Date</label>
            <input 
              type="date" 
              className="input-field" 
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />
          </div>
          {error && <p style={{ color: 'var(--error)', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</p>}
          <button type="submit" className="btn-primary" style={{ width: '100%' }}>Create Assignment</button>
        </form>
      </div>
    </div>

    <div className="glass-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h3 style={{ margin: 0 }}>{view === 'active' ? 'Reading in Progress' : 'Reading History'}</h3>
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
            History
          </button>
          <button 
            onClick={() => setView('analytics')}
            style={{ 
              padding: '0.5rem 1rem', 
              borderRadius: '0.4rem', 
              border: 'none', 
              background: view === 'analytics' ? 'var(--primary)' : 'transparent',
              color: 'white',
              cursor: 'pointer',
              fontSize: '0.875rem'
            }}
          >
            Analytics
          </button>
        </div>
      </div>

      {view === 'analytics' ? (
        <div style={{ padding: '1rem' }}>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
            {students.map(s => {
              const completedCount = assignments.filter(a => a.studentId === s.id && a.status === 'COMPLETED').length;
              const totalSeconds = assignments.filter(a => a.studentId === s.id).reduce((acc, a) => acc + a.secondsRead, 0);
              return (
                <div key={s.id} className="glass-card" style={{ textAlign: 'center', background: 'rgba(255,255,255,0.03)' }}>
                  <h4 style={{ margin: '0 0 0.5rem 0' }}>{s.name}</h4>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{completedCount}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Books Completed</div>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>Total: {formatDuration(totalSeconds)}</div>
                </div>
              );
            })}
          </div>
        </div>
      ) : assignments.filter(a => view === 'active' ? a.status !== 'COMPLETED' : a.status === 'COMPLETED').length === 0 ? (
        <p style={{ color: 'var(--text-muted)', padding: '1rem' }}>
          {view === 'active' ? 'No active assignments.' : 'No completed assignments yet.'}
        </p>
      ) : (
        <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                <th style={{ padding: '1rem' }}>Student</th>
                <th style={{ padding: '1rem' }}>Book</th>
                <th style={{ padding: '1rem' }}>Due Date</th>
                <th style={{ padding: '1rem' }}>Time Read</th>
                <th style={{ padding: '1rem' }}>Status</th>
                <th style={{ padding: '1rem' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {assignments
                .filter(a => view === 'active' ? a.status !== 'COMPLETED' : a.status === 'COMPLETED')
                .map(a => (
                  <tr key={a.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem' }}>{getStudentName(a.studentId)}</td>
                    <td style={{ padding: '1rem' }}>{getBookTitle(a.bookId)}</td>
                    <td style={{ padding: '1rem' }}>{new Date(a.dueDate).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem' }}>{formatDuration(a.secondsRead)}</td>
                    <td style={{ padding: '1rem' }}>
                      <span className={`badge ${a.status === 'COMPLETED' ? 'badge-teacher' : 'badge-student'}`}>
                        {a.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <button 
                        onClick={() => handleDelete(a.id)}
                        style={{ 
                          background: 'none', 
                          border: 'none', 
                          color: 'var(--error)', 
                          cursor: 'pointer',
                          fontSize: '0.875rem'
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
    </div>
  );
}

export default TeacherDashboard;

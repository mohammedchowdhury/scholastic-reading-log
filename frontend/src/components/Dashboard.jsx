import React from 'react';
import StudentDashboard from './StudentDashboard';
import TeacherDashboard from './TeacherDashboard';

function Dashboard({ user }) {
  return (
    <div className="container">
      {user.role === 'TEACHER' ? (
        <TeacherDashboard user={user} />
      ) : (
        <StudentDashboard user={user} />
      )}
    </div>
  );
}

export default Dashboard;

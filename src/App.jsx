import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './assets/components/LandingPage';
import Auth from './assets/components/Auth';
import UserDashboard from './assets/components/UserDashboard';
import AdminDashboard from './assets/components/AdminDashboard';
import FacultyDashboard from './assets/components/FacultyDashboard';
import MyBookings from './assets/components/MyBookings';

const Protected = ({ children, allowedRoles }) => {
  const raw = localStorage.getItem('campussync_user');
  if (!raw) return <Navigate to="/auth" replace />;
  const user = JSON.parse(raw);
  if (allowedRoles && !allowedRoles.includes(user.role))
    return <Navigate to="/auth" replace />;
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/"            element={<LandingPage />} />
        <Route path="/auth"        element={<Auth />} />

        <Route path="/dashboard"   element={
          <Protected allowedRoles={['student','faculty']}>
            <UserDashboard />
          </Protected>
        }/>

        <Route path="/my-bookings" element={
          <Protected allowedRoles={['student','faculty']}>
            <MyBookings />
          </Protected>
        }/>

        <Route path="/faculty"     element={
          <Protected allowedRoles={['faculty']}>
            <FacultyDashboard />
          </Protected>
        }/>

        <Route path="/admin"       element={
          <Protected allowedRoles={['admin']}>
            <AdminDashboard />
          </Protected>
        }/>

        <Route path="*"            element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
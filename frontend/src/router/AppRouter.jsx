import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '@/components/Layout/ProtectedRoute';
import Layout from '@/components/Layout/Layout';

// Lazy/direct page imports
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import StudentDetail from '@/pages/StudentDetail';
import ChatInterface from '@/pages/ChatInterface';
import InterventionLog from '@/pages/InterventionLog';
import AdminAnalytics from '@/pages/AdminAnalytics';
import Settings from '@/pages/Settings';
import Profile from '@/pages/Profile';

export const AppRouter = () => {
  return (
    <Routes>
      {/* Public Login Route */}
      <Route path="/login" element={<Login />} />

      {/* Protected Routes (Mentor & Admin) */}
      <Route element={<ProtectedRoute allowedRoles={['mentor', 'admin']} />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/students" element={<Dashboard />} />
          <Route path="/students/:studentId" element={<StudentDetail />} />
          <Route path="/chat" element={<ChatInterface />} />
          <Route path="/chat/:studentId" element={<ChatInterface />} />
          <Route path="/interventions" element={<InterventionLog />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/profile" element={<Profile />} />

          {/* Admin Only Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/analytics" element={<AdminAnalytics />} />
          </Route>
        </Route>
      </Route>

      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRouter;

import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import QuizPage from './pages/QuizPage';
import ResultPage from './pages/ResultPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminQuizManager from './pages/AdminQuizManager';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes */}
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/quiz/:id" element={<QuizPage />} />
      <Route path="/result/:id" element={<ResultPage />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/quizzes" element={<AdminQuizManager />} />
    </Routes>
  );
};

export default AppRoutes;

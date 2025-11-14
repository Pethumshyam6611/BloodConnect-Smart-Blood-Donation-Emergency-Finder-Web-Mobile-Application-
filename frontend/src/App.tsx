import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

// Pages
import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import DonorDashboard from '@/pages/DonorDashboard';
import RecipientDashboard from '@/pages/RecipientDashboard';
import HospitalDashboard from '@/pages/HospitalDashboard';
import EmergencyRequest from '@/pages/EmergencyRequest';
import MapPage from '@/pages/MapPage';
import FeedPage from '@/pages/FeedPage';
import ProfilePage from '@/pages/ProfilePage';

const App: React.FC = () => {
  const { isAuthenticated, fetchUser, user } = useAuth();

  useEffect(() => {
    if (isAuthenticated && !user) {
      fetchUser();
    }
  }, [isAuthenticated, user, fetchUser]);

  const getDashboardRoute = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'DONOR':
        return '/donor/dashboard';
      case 'RECIPIENT':
        return '/recipient/dashboard';
      case 'HOSPITAL_ADMIN':
        return '/hospital/dashboard';
      default:
        return '/';
    }
  };

  return (
    <Router>
      <Toaster position="top-right" richColors />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to={getDashboardRoute()} /> : <LoginPage />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to={getDashboardRoute()} /> : <RegisterPage />}
        />

        {/* Protected routes */}
        <Route
          path="/donor/dashboard"
          element={isAuthenticated ? <DonorDashboard /> : <Navigate to="/login" />}
        />
        <Route
          path="/recipient/dashboard"
          element={isAuthenticated ? <RecipientDashboard /> : <Navigate to="/login" />}
        />
        <Route
          path="/hospital/dashboard"
          element={isAuthenticated ? <HospitalDashboard /> : <Navigate to="/login" />}
        />
        <Route
          path="/emergency"
          element={isAuthenticated ? <EmergencyRequest /> : <Navigate to="/login" />}
        />
        <Route
          path="/map"
          element={isAuthenticated ? <MapPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/feed"
          element={isAuthenticated ? <FeedPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/profile"
          element={isAuthenticated ? <ProfilePage /> : <Navigate to="/login" />}
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;

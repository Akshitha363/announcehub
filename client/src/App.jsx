import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/common/ToastContainer';
import ProtectedRoute from './components/common/ProtectedRoute';

import PublicPortalPage from './pages/PublicPortalPage';
import PublicAnnouncementDetailPage from './pages/PublicAnnouncementDetailPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import CreateAnnouncementPage from './pages/CreateAnnouncementPage';
import EditAnnouncementPage from './pages/EditAnnouncementPage';
import AnnouncementDetailPage from './pages/AnnouncementDetailPage';
import ArchivedAnnouncementsPage from './pages/ArchivedAnnouncementsPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<PublicPortalPage />} />
      <Route path="/announcements/:id" element={<PublicAnnouncementDetailPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/announcements"
        element={
          <ProtectedRoute>
            <AnnouncementsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/announcements/new"
        element={
          <ProtectedRoute>
            <CreateAnnouncementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/announcements/:id"
        element={
          <ProtectedRoute>
            <AnnouncementDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/announcements/:id/edit"
        element={
          <ProtectedRoute>
            <EditAnnouncementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/archived"
        element={
          <ProtectedRoute>
            <ArchivedAnnouncementsPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
          <ToastContainer />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

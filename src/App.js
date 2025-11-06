import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import SplashPage from './pages/SplashPage';
import LoginPage from './pages/LoginPage';
import UserInfoPage from './pages/UserInfoPage';
import DashboardPage from './pages/DashboardPage';
import AttendanceSelectionPage from './pages/AttendanceSelectionPage';
import BarcodeScanPage from './pages/BarcodeScanPage';
import ReportsPage from './pages/ReportsPage';

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<SplashPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/user-info" element={<UserInfoPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/attendance-selection" element={<AttendanceSelectionPage />} />
        <Route path="/barcode-scan" element={<BarcodeScanPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

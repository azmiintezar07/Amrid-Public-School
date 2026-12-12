import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ContentProvider } from './context/ContentContext';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './pages/public/PublicLayout';
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import LeadershipPage from './pages/public/LeadershipPage';
import FacultyPage from './pages/public/FacultyPage';
import FacilitiesPage from './pages/public/FacilitiesPage';
import GalleryPage from './pages/public/GalleryPage';
import AdmissionsPage from './pages/public/AdmissionsPage';
import ApplyPage from './pages/public/ApplyPage';
import ContactPage from './pages/public/ContactPage';
import AdminPage from './pages/admin/AdminPage';
import MobileInstallPrompt from './components/common/MobileInstallPrompt';

export default function App() {
  return (
    <ThemeProvider>
      <ContentProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/home" element={<Navigate to="/" replace />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/leadership" element={<LeadershipPage />} />
                <Route path="/messages" element={<Navigate to="/leadership" replace />} />
                <Route path="/faculty" element={<FacultyPage />} />
                <Route path="/facilities" element={<FacilitiesPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/admissions" element={<AdmissionsPage />} />
                <Route path="/admission" element={<Navigate to="/admissions" replace />} />
                <Route path="/apply" element={<ApplyPage />} />
                <Route path="/enquiry" element={<Navigate to="/apply" replace />} />
                <Route path="/contact" element={<ContactPage />} />
              </Route>
              <Route path="/admin/*" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <MobileInstallPrompt />
          </BrowserRouter>
        </AuthProvider>
      </ContentProvider>
    </ThemeProvider>
  );
}

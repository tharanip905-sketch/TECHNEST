import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import WelcomeIntro from './components/WelcomeIntro';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingVoiceAssistant from './components/FloatingVoiceAssistant';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import ProtectedUserRoute from './components/ProtectedUserRoute';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import WebsitesPage from './pages/WebsitesPage';
import PostersPage from './pages/PostersPage';
import ServicesPage from './pages/ServicesPage';
import AuthPage from './pages/AuthPage';
import UserDashboardPage from './pages/UserDashboardPage';
import OrderProjectPage from './pages/OrderProjectPage';
import ContactPage from './pages/ContactPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return sessionStorage.getItem('technest_intro_seen') !== 'true';
    } catch {
      return true;
    }
  });

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  const handleReplayIntro = () => {
    try {
      sessionStorage.removeItem('technest_intro_seen');
    } catch {
      // ignore storage errors
    }
    setShowIntro(true);
  };

  return (
    <>
      <ScrollToTop />
      {showIntro && <WelcomeIntro onComplete={handleIntroComplete} />}

      <div className="flex min-h-screen flex-col bg-[#020409] text-slate-100">
        <Navbar onReplayIntro={handleReplayIntro} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/app" element={<Navigate to="/" replace />} />
            <Route path="/app/*" element={<Navigate to="/" replace />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/websites" element={<WebsitesPage />} />
            <Route path="/posters" element={<PostersPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/order-project" element={<OrderProjectPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<AuthPage defaultMode="login" />} />
            <Route path="/register" element={<AuthPage defaultMode="register" />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedUserRoute>
                  <UserDashboardPage />
                </ProtectedUserRoute>
              }
            />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedAdminRoute>
                  <AdminDashboardPage />
                </ProtectedAdminRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
        <FloatingVoiceAssistant />
      </div>
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

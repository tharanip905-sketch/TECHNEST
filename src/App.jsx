import { Suspense, lazy, useEffect, useState } from 'react';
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
import SeoHead from './components/SeoHead';
import ErrorBoundary from './components/ErrorBoundary';

import HomePage from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));
const PostersPage = lazy(() => import('./pages/PostersPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const AiStudioPage = lazy(() => import('./pages/AiStudioPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const UserDashboardPage = lazy(() => import('./pages/UserDashboardPage'));
const OrderProjectPage = lazy(() => import('./pages/OrderProjectPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function RouteLoader() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center">
      <div className="flex items-center gap-3 rounded-2xl border border-cyan-500/20 bg-slate-950/80 px-5 py-3 text-sm text-cyan-200">
        <span className="h-2.5 w-2.5 animate-ping rounded-full bg-cyan-400" />
        <span className="font-mono text-xs uppercase tracking-[0.2em]">Loading TECHNEST...</span>
      </div>
    </div>
  );
}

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
      <SeoHead />
      <ScrollToTop />
      {showIntro && <WelcomeIntro onComplete={handleIntroComplete} />}

      <div className="flex min-h-screen flex-col bg-[#020409] text-slate-100">
        <Navbar onReplayIntro={handleReplayIntro} />
        <main className="flex-1">
          <ErrorBoundary>
            <Suspense fallback={<RouteLoader />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/app" element={<Navigate to="/" replace />} />
                <Route path="/app/*" element={<Navigate to="/" replace />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                <Route path="/websites" element={<Navigate to="/" replace />} />
                <Route path="/websites/*" element={<Navigate to="/" replace />} />
                <Route path="/posters" element={<PostersPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/ai-studio" element={<AiStudioPage />} />
                <Route path="/order-project" element={<OrderProjectPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<AuthPage defaultMode="login" />} />
                <Route path="/register" element={<AuthPage defaultMode="register" />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedUserRoute>
                      <UserDashboardPage />
                    </ProtectedUserRoute>
                  }
                />
                <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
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
            </Suspense>
          </ErrorBoundary>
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

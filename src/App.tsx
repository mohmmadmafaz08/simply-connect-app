import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { DashboardLayout } from './components/DashboardLayout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { FindTeammatesPage } from './pages/FindTeammatesPage';
import { TeamBuilderPage } from './pages/TeamBuilderPage';
import { MicroCollaborationPage } from './pages/MicroCollaborationPage';
import { SkillInsightsPage } from './pages/SkillInsightsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ResumeBuilderPage } from './pages/ResumeBuilderPage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { AIChatPage } from './pages/AIChatPage';
import { AIFeedbackPage } from './pages/AIFeedbackPage';

export default function App() {
  const { isLoaded, isAuthenticated } = useAuth();

  if (!isLoaded) {
    return <div className="min-h-screen bg-zinc-950 flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></div></div>;
  }

  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LandingPage />} />

          {/* Legacy Auth paths mapped to landing */}
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/register" element={<Navigate to="/" replace />} />
          <Route path="/onboarding" element={<Navigate to="/" replace />} />

          {/* Protected Dashboard Routes */}
          <Route element={isAuthenticated ? <DashboardLayout /> : <Navigate to="/" replace />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/find" element={<FindTeammatesPage />} />
            <Route path="/team-builder" element={<TeamBuilderPage />} />
            <Route path="/micro" element={<MicroCollaborationPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:eventId" element={<EventDetailsPage />} />
            <Route path="/insights" element={<SkillInsightsPage />} />
            <Route path="/ai-feedback" element={<AIFeedbackPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/:userId" element={<ProfilePage />} />
            <Route path="/resume" element={<ResumeBuilderPage />} />
            <Route path="/chat" element={<AIChatPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

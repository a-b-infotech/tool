import React, { useCallback, useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { FreeToolsPage } from './pages/FreeToolsPage';
import { ToolPage } from './pages/ToolPage';
import { AdminPage } from './pages/AdminPage';
import { AccountPage, LoginPage, SignUpPage } from './pages/AuthPages';
import { AboutPage, DisclaimerPage, PrivacyPage, WhatsNewPage } from './pages/InfoPages';
import {
  clearLegacyBrowserStorage,
  getActiveSession,
  getSessionRemainingMs,
  logoutUser,
  syncFirmProfileToSheet,
  userToFirmProfile,
  type ActiveSession,
} from './utils/auth';
import type { FirmProfile } from './types/tools';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = hash.replace(/^#/, '');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
};

const AppShell: React.FC = () => {
  const [session, setSession] = useState<ActiveSession | null>(() => {
    clearLegacyBrowserStorage();
    return getActiveSession();
  });
  const [firmProfile, setFirmProfile] = useState<FirmProfile>(() => userToFirmProfile(null));
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [remainingMinutes, setRemainingMinutes] = useState(60);
  const navigate = useNavigate();

  const handleLogout = useCallback((expired = false) => {
    void logoutUser();
    setSession(null);
    setFirmProfile(userToFirmProfile(null));
    setProfileModalOpen(false);
    if (expired) {
      navigate('/login?reason=expired');
    }
  }, [navigate]);

  // Enforce 1-hour automatic session timeout
  useEffect(() => {
    if (!session) {
      setRemainingMinutes(0);
      return;
    }
    const check = () => {
      const ms = getSessionRemainingMs();
      if (ms <= 0) {
        handleLogout(true);
      } else {
        setRemainingMinutes(Math.max(1, Math.ceil(ms / 60000)));
      }
    };
    check();
    const timer = window.setInterval(check, 15000);
    return () => window.clearInterval(timer);
  }, [session, handleLogout]);

  const handleAuthSuccess = (nextSession: ActiveSession, nextFirm: FirmProfile) => {
    setSession(nextSession);
    setFirmProfile(nextFirm);
    setRemainingMinutes(60);
  };

  const handleUpdateFirmProfile = (nextFirm: FirmProfile) => {
    setFirmProfile(nextFirm);
    void syncFirmProfileToSheet(nextFirm)
      .then((updatedUser) => {
        if (updatedUser) {
          const cur = getActiveSession();
          if (cur) setSession({ ...cur, user: updatedUser });
          setFirmProfile(userToFirmProfile(updatedUser));
        }
      })
      .catch(() => {
        // Keep modal close non-blocking
      });
  };

  const user = session?.user || null;

  return (
    <Layout
      firmProfile={firmProfile}
      onUpdateFirmProfile={handleUpdateFirmProfile}
      user={user}
      remainingMinutes={remainingMinutes}
      onLogout={() => handleLogout(false)}
      profileModalOpen={profileModalOpen}
      setProfileModalOpen={setProfileModalOpen}
    >
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/free-tools" element={<FreeToolsPage />} />
        <Route
          path="/free-tools/*"
          element={<ToolPage firmProfile={firmProfile} isLoggedIn={Boolean(user)} />}
        />
        <Route path="/login" element={<LoginPage onAuthSuccess={handleAuthSuccess} />} />
        <Route path="/signup" element={<SignUpPage onAuthSuccess={handleAuthSuccess} />} />
        <Route
          path="/account"
          element={
            <AccountPage
              user={user}
              firmProfile={firmProfile}
              remainingMinutes={remainingMinutes}
              onOpenFirmProfile={() => setProfileModalOpen(true)}
              onLogout={() => handleLogout(false)}
            />
          }
        />
        <Route
          path="/admin"
          element={<AdminPage user={user} onSessionExpired={() => handleLogout(true)} />}
        />
        <Route path="/whats-new" element={<WhatsNewPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/disclaimer" element={<DisclaimerPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="*" element={<Navigate to="/free-tools" replace />} />
      </Routes>
    </Layout>
  );
};

export const App: React.FC = () => (
  <HashRouter>
    <ScrollToTop />
    <AppShell />
  </HashRouter>
);

export default App;

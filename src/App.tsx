import React, { useCallback, useEffect, useRef, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { FreeToolsPage } from './pages/FreeToolsPage';
import { ToolPage } from './pages/ToolPage';
import { AdminPage } from './pages/AdminPage';
import { AccountPage, LoginPage, SignUpPage } from './pages/AuthPages';
import { AboutPage, DisclaimerPage, PrivacyPage, WhatsNewPage } from './pages/InfoPages';
import {
  clearLegacyLocalStorage,
  getActiveSession,
  getStoredSessionToken,
  INACTIVITY_TIMEOUT_MS,
  logoutUser,
  restoreSessionFromSheet,
  setStoredLastActivity,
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
    clearLegacyLocalStorage();
    return getActiveSession();
  });
  const [restoring, setRestoring] = useState<boolean>(() => Boolean(getStoredSessionToken()));
  const [firmProfile, setFirmProfile] = useState<FirmProfile>(() => userToFirmProfile(null));
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(
    Math.ceil(INACTIVITY_TIMEOUT_MS / 1000)
  );
  const lastActivityRef = useRef<number>(Date.now());
  const lastStorageSyncRef = useRef<number>(0);
  const navigate = useNavigate();

  // On page refresh, restore live user & firm data directly from Google Sheet via sessionToken
  useEffect(() => {
    if (!getStoredSessionToken()) {
      setRestoring(false);
      return;
    }
    restoreSessionFromSheet()
      .then((restored) => {
        if (restored) {
          lastActivityRef.current = Date.now();
          setSession(restored);
          setFirmProfile(userToFirmProfile(restored.user));
          setRemainingSeconds(Math.ceil(INACTIVITY_TIMEOUT_MS / 1000));
        }
      })
      .finally(() => setRestoring(false));
  }, []);

  const handleLogout = useCallback(
    (inactive = false) => {
      void logoutUser();
      setSession(null);
      setFirmProfile(userToFirmProfile(null));
      setProfileModalOpen(false);
      if (inactive) {
        navigate('/login?reason=inactive');
      }
    },
    [navigate]
  );

  // Stay logged in while active; auto-logout after 5 minutes of inactivity
  useEffect(() => {
    if (!session) {
      setRemainingSeconds(0);
      return;
    }

    lastActivityRef.current = Date.now();
    setStoredLastActivity(lastActivityRef.current);
    setRemainingSeconds(Math.ceil(INACTIVITY_TIMEOUT_MS / 1000));

    const recordActivity = () => {
      const now = Date.now();
      lastActivityRef.current = now;
      if (now - lastStorageSyncRef.current >= 1000) {
        lastStorageSyncRef.current = now;
        setStoredLastActivity(now);
      }
    };

    const events: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
      'pointerdown',
      'input',
    ];
    events.forEach((evt) => window.addEventListener(evt, recordActivity, { passive: true }));

    const timer = window.setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current;
      const leftMs = INACTIVITY_TIMEOUT_MS - elapsed;
      if (leftMs <= 0) {
        handleLogout(true);
      } else {
        setRemainingSeconds(Math.ceil(leftMs / 1000));
      }
    }, 1000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, recordActivity));
      window.clearInterval(timer);
    };
  }, [session, handleLogout]);

  const handleAuthSuccess = (nextSession: ActiveSession, nextFirm: FirmProfile) => {
    lastActivityRef.current = Date.now();
    setSession(nextSession);
    setFirmProfile(nextFirm);
    setRemainingSeconds(Math.ceil(INACTIVITY_TIMEOUT_MS / 1000));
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

  if (restoring) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-600">
        Restoring session...
      </div>
    );
  }

  return (
    <Layout
      firmProfile={firmProfile}
      onUpdateFirmProfile={handleUpdateFirmProfile}
      user={user}
      remainingSeconds={remainingSeconds}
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
              remainingSeconds={remainingSeconds}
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

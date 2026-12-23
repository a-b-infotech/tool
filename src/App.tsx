import React, { useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { FreeToolsPage } from './pages/FreeToolsPage';
import { ToolPage } from './pages/ToolPage';
import { AccountPage, LoginPage, SignUpPage } from './pages/AuthPages';
import { AboutPage, DisclaimerPage, PrivacyPage, WhatsNewPage } from './pages/InfoPages';
import {
  getCurrentUser,
  logoutUser,
  refreshUserFromSheet,
  syncFirmProfileToSheet,
  userToFirmProfile,
  type UserAccount,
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

export const App: React.FC = () => {
  const [user, setUser] = useState<UserAccount | null>(() => getCurrentUser());
  const [firmProfile, setFirmProfile] = useState<FirmProfile>(() =>
    userToFirmProfile(getCurrentUser())
  );
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Always refresh logged-in user data directly from Google Sheet
  useEffect(() => {
    const existing = getCurrentUser();
    if (!existing?.email) return;
    refreshUserFromSheet(existing.email)
      .then((fresh) => {
        setUser(fresh);
        setFirmProfile(userToFirmProfile(fresh));
      })
      .catch(() => {
        // Keep session if offline, or user can re-login
      });
  }, []);

  const handleAuthSuccess = (nextUser: UserAccount, nextFirm: FirmProfile) => {
    setUser(nextUser);
    setFirmProfile(nextFirm);
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setFirmProfile(userToFirmProfile(null));
  };

  const handleUpdateFirmProfile = (nextFirm: FirmProfile) => {
    setFirmProfile(nextFirm);
    void syncFirmProfileToSheet(user, nextFirm).then((updatedUser) => {
      if (updatedUser) {
        setUser(updatedUser);
        setFirmProfile(userToFirmProfile(updatedUser));
      }
    });
  };

  return (
    <HashRouter>
      <ScrollToTop />
      <Layout
        firmProfile={firmProfile}
        onUpdateFirmProfile={handleUpdateFirmProfile}
        user={user}
        onLogout={handleLogout}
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
                onOpenFirmProfile={() => setProfileModalOpen(true)}
                onLogout={handleLogout}
              />
            }
          />
          <Route path="/whats-new" element={<WhatsNewPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/disclaimer" element={<DisclaimerPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<Navigate to="/free-tools" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;

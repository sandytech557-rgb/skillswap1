import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SkillSwapProvider } from './context/SkillSwapContext';
import Layout from './components/Layout';
import ToastContainer from './components/ToastContainer';
import LandingPage from './pages/LandingPage';
import MarketplacePage from './pages/MarketplacePage';
import WalletPage from './pages/WalletPage';
import SessionsPage from './pages/SessionsPage';
import MentorDeskPage from './pages/MentorDeskPage';

export default function App() {
  return (
    <SkillSwapProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/wallet" element={<WalletPage />} />
            <Route path="/sessions" element={<SessionsPage />} />
            <Route path="/mentor" element={<MentorDeskPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </SkillSwapProvider>
  );
}

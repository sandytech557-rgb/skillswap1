import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialState } from '../data/seedData';
import { api } from '../services/api';
import {
  bookSession as engineBookSession,
  cancelSession as engineCancelSession,
  completeSession as engineCompleteSession,
  createOffer as engineCreateOffer,
  getMemberStats,
  rateSession as engineRateSession,
} from '../utils/skillSwapEngine';

const STORAGE_KEY = 'skillswap_state_v1';
const THEME_KEY = 'skillswap_theme';
const TEMPLATE_KEY = 'skillswap_template';

export const DESIGN_TEMPLATES = [
  { id: 'premium-saas', label: 'Premium SaaS' },
  { id: 'dark-futuristic', label: 'Dark Futuristic' },
  { id: 'minimal-modern', label: 'Minimal Modern' },
  { id: 'creative-edtech', label: 'Creative EdTech' },
];

const SkillSwapContext = createContext(null);

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.members) || !Array.isArray(parsed.offers)) {
      return createInitialState();
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function SkillSwapProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [toasts, setToasts] = useState([]);
  const [template, setTemplate] = useState(() => {
    try {
      return localStorage.getItem(TEMPLATE_KEY) || 'premium-saas';
    } catch {
      return 'premium-saas';
    }
  });
  const [authUser, setAuthUser] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.template = template;
    if (darkMode || template === 'dark-futuristic') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
      localStorage.setItem(TEMPLATE_KEY, template);
    } catch {
      // Ignore
    }
  }, [darkMode, template]);

  const addToast = (message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const activeMember = useMemo(
    () => state.members.find((m) => m.id === state.activeMemberId) || state.members[0],
    [state.members, state.activeMemberId]
  );

  const activeStats = useMemo(
    () => getMemberStats(activeMember.id, state.members, state.transactions),
    [activeMember.id, state.members, state.transactions]
  );

  const switchMember = (memberId) => {
    const target = state.members.find((m) => m.id === memberId);
    if (!target) return;
    setState((prev) => ({ ...prev, activeMemberId: memberId }));
    addToast(`Switched active member to ${target.name}`, 'info');
  };

  const resetDemoData = () => {
    const fresh = createInitialState();
    setState(fresh);
    addToast('Demo data restored to initial state.', 'info');
  };

  const bookSession = (offerId, slotId) => {
    const res = engineBookSession(state, {
      learnerId: activeMember.id,
      offerId,
      slotId,
    });
    if (!res.ok) {
      addToast(res.error, 'error');
      return res;
    }
    setState(res.state);
    addToast(`Session booked! ID: ${res.booking.id}`, 'success');
    return res;
  };

  const cancelSession = (bookingId) => {
    const res = engineCancelSession(state, {
      bookingId,
      memberId: activeMember.id,
    });
    if (!res.ok) {
      addToast(res.error, 'error');
      return res;
    }
    setState(res.state);
    addToast(
      `Session cancelled. ${res.refundAmount} credit${res.refundAmount === 1 ? '' : 's'} refunded.`,
      'success'
    );
    return res;
  };

  const completeSession = (bookingId) => {
    const res = engineCompleteSession(state, {
      bookingId,
      mentorId: activeMember.id,
    });
    if (!res.ok) {
      addToast(res.error, 'error');
      return res;
    }
    setState(res.state);
    addToast('Session marked Completed! Credits added to your wallet.', 'success');
    return res;
  };

  const rateSession = (bookingId, stars) => {
    const res = engineRateSession(state, {
      bookingId,
      learnerId: activeMember.id,
      stars,
    });
    if (!res.ok) {
      addToast(res.error, 'error');
      return res;
    }
    setState(res.state);
    addToast(`Thank you! Rated ${stars} star${stars === 1 ? '' : 's'}.`, 'success');
    return res;
  };

  const createOffer = (payload) => {
    const res = engineCreateOffer(state, {
      ...payload,
      mentorId: activeMember.id,
    });
    if (!res.ok) {
      addToast(res.error, 'error');
      return res;
    }
    setState(res.state);
    addToast(`Skill offer "${res.offer.title}" published!`, 'success');
    return res;
  };

  const loginAccount = async (email, password) => {
    try {
      const data = await api.auth.login({ email, password });
      localStorage.setItem('skillswap_jwt', data.token);
      setAuthUser(data.user);
      addToast(`Welcome back, ${data.user.name}!`, 'success');
      return { ok: true };
    } catch (err) {
      addToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const registerAccount = async (payload) => {
    try {
      const data = await api.auth.register(payload);
      localStorage.setItem('skillswap_jwt', data.token);
      setAuthUser(data.user);
      addToast(`Account created! You received 10 starting credits.`, 'success');
      return { ok: true };
    } catch (err) {
      addToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const logoutAccount = () => {
    localStorage.removeItem('skillswap_jwt');
    setAuthUser(null);
    addToast('Signed out. Switched back to Demo Mode.', 'info');
  };

  const handleSetTemplate = (nextTemplate) => {
    setTemplate(nextTemplate);
    if (nextTemplate === 'dark-futuristic') {
      setDarkMode(true);
    }
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      if (!next && template === 'dark-futuristic') {
        setTemplate('premium-saas');
      }
      return next;
    });
  };

  const value = {
    state,
    activeMember,
    activeStats,
    template,
    setTemplate: handleSetTemplate,
    authUser,
    loginAccount,
    registerAccount,
    logoutAccount,
    darkMode,
    toggleDarkMode,
    toasts,
    addToast,
    dismissToast,
    switchMember,
    resetDemoData,
    bookSession,
    cancelSession,
    completeSession,
    rateSession,
    createOffer,
  };

  return <SkillSwapContext.Provider value={value}>{children}</SkillSwapContext.Provider>;
}

export function useSkillSwap() {
  const ctx = useContext(SkillSwapContext);
  if (!ctx) throw new Error('useSkillSwap must be used within SkillSwapProvider');
  return ctx;
}

/**
 * Application Constants matching Slitch Design Tokens & System Rules
 */

export const RISK_TIERS = {
  GREEN: 'green',
  AMBER: 'amber',
  RED: 'red',
};

export const RISK_THRESHOLDS = {
  LOW_MAX: 0.35,
  MEDIUM_MAX: 0.65,
};

export const TIER_CONFIG = {
  green: {
    label: 'Low Risk',
    color: '#10B981',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
  amber: {
    label: 'Medium Risk',
    color: '#F59E0B',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  red: {
    label: 'High Risk',
    color: '#EF4444',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    dot: 'bg-rose-500',
  },
};

export const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: 'dashboard', roles: ['mentor', 'admin'] },
  { label: 'Students', path: '/students', icon: 'group', roles: ['mentor', 'admin'] },
  { label: 'AI Mentor', path: '/chat', icon: 'smart_toy', roles: ['mentor', 'admin'] },
  { label: 'Intervention Log', path: '/interventions', icon: 'history_edu', roles: ['mentor', 'admin'] },
  { label: 'Analytics', path: '/analytics', icon: 'leaderboard', roles: ['admin'] },
  { label: 'Settings', path: '/settings', icon: 'settings', roles: ['mentor', 'admin'] },
];

export const DEMO_CREDENTIALS = {
  mentor: { email: 'mentor@ldrphackathon.com', password: 'hackathon2026', role: 'mentor' },
  admin: { email: 'admin@ldrphackathon.com', password: 'hackathon2026', role: 'admin' },
};

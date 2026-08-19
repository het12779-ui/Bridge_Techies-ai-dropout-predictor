/**
 * Formatting utilities for academic risk platform
 */

export const formatScore = (val) => {
  if (val === null || val === undefined) return '0.0%';
  const num = typeof val === 'number' ? val : parseFloat(val);
  return isNaN(num) ? '0.0%' : `${num.toFixed(1)}%`;
};

export const formatGPA = (val) => {
  if (val === null || val === undefined) return '0.00';
  const num = typeof val === 'number' ? val : parseFloat(val);
  return isNaN(num) ? '0.00' : num.toFixed(2);
};

export const formatDate = (isoString) => {
  if (!isoString) return 'N/A';
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return isoString;
  }
};

export const formatDateTime = (isoString) => {
  if (!isoString) return 'N/A';
  try {
    const d = new Date(isoString);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
};

export const getTierLabel = (tier) => {
  const t = String(tier || '').toLowerCase();
  if (t === 'red' || t === 'high') return 'High Risk';
  if (t === 'amber' || t === 'medium') return 'Medium Risk';
  return 'Low Risk';
};

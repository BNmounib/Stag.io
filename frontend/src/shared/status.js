export const STATUS = {
  OPEN: 'open',
  SAVED: 'saved',
  PENDING: 'pending',
  INTERVIEW: 'interview',
  ACCEPTED: 'accepted',
  REFUSED: 'refused',
  REJECTED: 'rejected',
  VALIDATED: 'validated',
  PLACED: 'placed',
  UNPLACED: 'unplaced',
  ACTIVE: 'active',
  INACTIVE: 'inactive'
};

export function normalizeStatus(value = '') {
  return String(value).trim().toLowerCase().replace(/\s+/g, '-');
}

export function statusLabel(status) {
  const normalized = normalizeStatus(status);
  const labels = {
    open: 'Open',
    saved: 'Saved',
    pending: 'Pending',
    interview: 'Interview',
    accepted: 'Accepted',
    refused: 'Refused',
    rejected: 'Rejected',
    validated: 'Validated',
    placed: 'Placed',
    unplaced: 'Unplaced',
    active: 'Active',
    inactive: 'Inactive'
  };
  return labels[normalized] || String(status || 'Unknown');
}

export function statusTone(status) {
  const normalized = normalizeStatus(status);
  if (['accepted', 'validated', 'placed', 'active', 'open'].includes(normalized)) return 'positive';
  if (['pending', 'saved', 'interview'].includes(normalized)) return 'warning';
  if (['rejected', 'refused', 'unplaced', 'inactive'].includes(normalized)) return 'danger';
  return 'neutral';
}

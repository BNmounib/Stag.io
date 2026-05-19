import React from 'react';
import './shared.css';

export default function StatusBadge({ status, label }) {
  const normalizedStatus = String(status || '').toLowerCase();

  const statusLabels = {
    pending: 'Pending',
    interview: 'Interview',
    company_accepted: 'Accepted',
    accepted: 'Accepted',
    company_rejected: 'Rejected',
    rejected: 'Rejected',
    admin_validated: 'Admin Validated',
    company_signed: 'Company Signed',
    student_signed: 'Completed',
    completed: 'Completed',
    saved: 'Saved'
  };

  return (
    <span className={`status-badge status-${normalizedStatus}`}>
      {label || statusLabels[normalizedStatus] || status}
    </span>
  );
}
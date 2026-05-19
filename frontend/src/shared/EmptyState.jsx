import React from 'react';
import './shared.css';

export default function EmptyState({ title, description, action }) {
  return (
    <div className="ui-empty-state">
      <div className="ui-empty-icon">◎</div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action || null}
    </div>
  );
}

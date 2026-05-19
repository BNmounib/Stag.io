import React from 'react';
import './shared.css';

export default function LoadingBlock({ label = 'Loading data...' }) {
  return (
    <div className="ui-loading-card">
      <div className="ui-loading-line large" />
      <div className="ui-loading-line" />
      <div className="ui-loading-line short" />
      <p>{label}</p>
    </div>
  );
}

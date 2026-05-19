import React from 'react';
import '../company/company.css';

export default function CompanyProfilePreview({ company }) {
  if (!company) return null;

  const initials = company.name
    ? company.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
    : 'CP';

  return (
    <div className="company-card company-profile-preview-card" style={{ maxWidth: '600px', margin: '0 auto', width: '100%' }}>
      <div className="company-profile-preview-top">
        <div>
          <h2 className="company-profile-preview-heading">Company Profile</h2>
          <p className="company-profile-preview-subheading">{company.sector || 'Industry sector not specified'}</p>
        </div>
        <span className="company-profile-preview-badge">Official</span>
      </div>
      
      <div className="company-profile-preview-hero">
        <div className="company-profile-preview-avatar">
          {company.logo ? <img src={company.logo} alt="Logo" /> : <span>{initials}</span>}
        </div>
        <div className="company-profile-preview-main">
          <h3>{company.name || 'Company Name'}</h3>
          <p>{company.city || 'Location not specified'}</p>
        </div>
      </div>
      
      <div className="company-profile-preview-info">
        <div className="company-profile-preview-row">
          <span className="company-profile-preview-label">✉ Email</span>
          <span className="company-profile-preview-value">{company.email || company?.user?.email || 'Not provided'}</span>
        </div>
        <div className="company-profile-preview-row">
          <span className="company-profile-preview-label">☎ Phone</span>
          <span className="company-profile-preview-value">{company.phone || 'Not provided'}</span>
        </div>
        <div className="company-profile-preview-row">
          <span className="company-profile-preview-label">🌐 Website</span>
          <span className="company-profile-preview-value">{company.website || 'Not provided'}</span>
        </div>
        <div className="company-profile-preview-row">
          <span className="company-profile-preview-label">📍 Address</span>
          <span className="company-profile-preview-value">{company.address || 'Not provided'}</span>
        </div>
      </div>
      
      <div className="company-profile-preview-about">
        <h4>About</h4>
        <p>{company.description || 'No description provided.'}</p>
      </div>
    </div>
  );
}

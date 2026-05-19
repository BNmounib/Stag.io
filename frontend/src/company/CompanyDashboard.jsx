import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CompanySidebar from './CompanySidebar';
import CompanyTopbar from './CompanyTopbar';
import { useCompany } from '../context/CompanyContext';
import { getOffers, getCandidates } from '../api/company';
import './company.css';
import StatusBadge from '../shared/StatusBadge';
import LoadingBlock from '../shared/LoadingBlock';

const normalizeCandidateStatus = (status) => {
  const value = String(status || 'pending').toLowerCase();

  /*
    Same logic as Company Candidates page:
    completed / signed / validated statuses should appear as Accepted.
  */
  if (
    value === 'completed' ||
    value === 'company_signed' ||
    value === 'admin_validated' ||
    value === 'validated' ||
    value === 'approved' ||
    value === 'accepted' ||
    value === 'student_signed' ||
    value === 'company_accepted'
  ) {
    return 'accepted';
  }

  if (
    value === 'interview_scheduled' ||
    value === 'interviewed' ||
    value === 'interview'
  ) {
    return 'interview';
  }

  if (
    value === 'rejected' ||
    value === 'company_rejected' ||
    value === 'admin_rejected'
  ) {
    return 'rejected';
  }

  return value;
};

const getCandidateStatusLabel = (status) => {
  const normalized = normalizeCandidateStatus(status);

  if (normalized === 'accepted') return 'Accepted';
  if (normalized === 'rejected') return 'Rejected';
  if (normalized === 'pending') return 'Pending';
  if (normalized === 'interview') return 'Interview';

  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

export default function CompanyDashboard() {
  const navigate = useNavigate();
  const { stats, loading: contextLoading } = useCompany();

  const [topOffers, setTopOffers] = useState([]);
  const [latestCandidates, setLatestCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [offersData, candidatesData] = await Promise.all([
          getOffers(),
          getCandidates({ limit: 5 })
        ]);

        setTopOffers(Array.isArray(offersData) ? offersData.slice(0, 3) : []);
        setLatestCandidates(
          Array.isArray(candidatesData) ? candidatesData.slice(0, 5) : []
        );
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const cards = [
    {
      label: 'Total Offers',
      value: stats.totalOffers,
      icon: '▣',
      cls: 'company-blue'
    },
    {
      label: 'Total Candidates',
      value: stats.totalApplications,
      icon: '👥',
      cls: 'company-green'
    },
    {
      label: 'Accepted',
      value: stats.accepted || 0,
      icon: '✓',
      cls: 'company-lime'
    },
    {
      label: 'Pending',
      value: stats.pendingApplications,
      icon: '◔',
      cls: 'company-orange'
    },
    {
      label: 'Interview',
      value: stats.interviews,
      icon: '◎',
      cls: 'company-sky'
    }
  ];

  const quickActions = [
    {
      title: 'Create Offer',
      subtitle: 'Post a new internship offer',
      icon: '＋',
      onClick: () => navigate('/company/offers')
    },
    {
      title: 'View Candidates',
      subtitle: 'Check recent applications',
      icon: '👥',
      onClick: () => navigate('/company/candidates')
    },
    {
      title: 'Manage Offers',
      subtitle: 'Update or delete offers',
      icon: '📁',
      onClick: () => navigate('/company/offers')
    },
    {
      title: 'Edit Profile',
      subtitle: 'Update company information',
      icon: '✎',
      onClick: () => navigate('/company/profile')
    }
  ];

  if (contextLoading || loading) {
    return (
      <div className="company-page">
        <CompanySidebar />

        <main className="company-main">
          <CompanyTopbar />
          <LoadingBlock label="Loading dashboard..." />
        </main>
      </div>
    );
  }

  return (
    <div className="company-page">
      <CompanySidebar />

      <main className="company-main">
        <CompanyTopbar />

        <h1 className="company-section-title">Dashboard</h1>

        <p className="company-section-subtitle">
          Manage offers, candidates, and activities
        </p>

        {/* Stats Cards */}
        <div className="company-grid-3" style={{ marginBottom: 18 }}>
          {cards.map((card) => (
            <div key={card.label} className="company-card">
              <div className={`company-stat-icon ${card.cls}`}>
                {card.icon}
              </div>

              <h2 className="company-stat-value">{card.value}</h2>

              <p className="company-stat-label">{card.label}</p>
            </div>
          ))}
        </div>

        {/* Quick Access */}
        <div className="company-card company-quick-card">
          <div className="company-card-head">
            <div>
              <h3 style={{ margin: 0 }}>Quick Access</h3>

              <p
                className="company-section-subtitle"
                style={{ margin: '6px 0 0' }}
              >
                Common shortcuts to manage your internship workflow
              </p>
            </div>
          </div>

          <div className="company-quick-grid">
            {quickActions.map((action) => (
              <button
                key={action.title}
                className="company-quick-action"
                onClick={action.onClick}
                type="button"
              >
                <div className="company-quick-icon">{action.icon}</div>

                <div className="company-quick-content">
                  <span className="company-quick-title">
                    {action.title}
                  </span>

                  <span className="company-quick-subtitle">
                    {action.subtitle}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="company-grid-2 company-dashboard-split">
          <div className="company-card">
            <div className="company-card-head">
              <div>
                <h3 style={{ margin: 0 }}>Top offers</h3>

                <p
                  className="company-section-subtitle"
                  style={{ margin: '6px 0 0' }}
                >
                  Best performing internship offers
                </p>
              </div>

              <button
                className="company-btn-light"
                onClick={() => navigate('/company/offers')}
                type="button"
              >
                VIEW ALL
              </button>
            </div>

            <div className="company-table company-table-compact">
              <div className="company-table-head">
                <span>Offer</span>
                <span>Type</span>
                <span>Applications</span>
              </div>

              {topOffers.map((offer) => (
                <div key={offer.id} className="company-table-row">
                  <span>{offer.title}</span>
                  <span>{offer.internship_type || offer.type}</span>
                  <span>{offer.applications_count || 0}</span>
                </div>
              ))}

              {topOffers.length === 0 && (
                <div
                  style={{
                    padding: '20px',
                    textAlign: 'center',
                    color: '#64748b'
                  }}
                >
                  No offers created yet.
                </div>
              )}
            </div>
          </div>

          <div className="company-card">
            <div className="company-card-head">
              <div>
                <h3 style={{ margin: 0 }}>Latest candidates</h3>

                <p
                  className="company-section-subtitle"
                  style={{ margin: '6px 0 0' }}
                >
                  Quick access to recent applications
                </p>
              </div>

              <button
                className="company-btn-light"
                onClick={() => navigate('/company/candidates')}
                type="button"
              >
                VIEW ALL
              </button>
            </div>

            <div className="company-list">
              {latestCandidates.length > 0 ? (
                latestCandidates.map((app) => {
                  const normalizedStatus = normalizeCandidateStatus(app.status);
                  const statusLabel = getCandidateStatusLabel(app.status);

                  return (
                    <div className="company-row-card" key={app.id}>
                      <div className="company-row-left">
                        <div className="company-row-title">
                          <h3>
                            {app.student?.fullName ||
                              app.student?.full_name ||
                              app.student?.name ||
                              'Student'}
                          </h3>

                          <StatusBadge
                            status={normalizedStatus}
                            label={statusLabel}
                          />
                        </div>

                        <div className="company-meta">
                          <span>{app.offer?.title || 'No offer title'}</span>
                          <span>{app.student?.wilaya || 'No wilaya'}</span>
                        </div>
                      </div>

                      <div className="company-actions">
                        <button
                          className="company-btn-light"
                          onClick={() => navigate('/company/candidates')}
                          type="button"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div
                  style={{
                    padding: '20px',
                    textAlign: 'center',
                    color: '#64748b'
                  }}
                >
                  No candidates yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
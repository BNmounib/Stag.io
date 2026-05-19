import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminTopbar from './AdminTopbar';
import { useAdmin } from '../context/AdminContext';
import '../shared/admin.css';
import StatusBadge from '../shared/StatusBadge';

function getPercent(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data, loading } = useAdmin();

  const dashboardStats = useMemo(() => {
    const stats = data.stats || {};
    const validations = Array.isArray(data.validations) ? data.validations : [];
    
    const totalStudents = stats.total_students || 0;
    const totalCompanies = stats.total_companies || 0;
    const totalOffers = stats.total_offers || 0;
    const totalCandidates = stats.total_applications || 0;

    const placed = stats.placed_students || 0;
    const searching = stats.searching_students || 0;
    const unplaced = stats.unplaced_students || 0;

    const pending = validations.filter((item) => item.validation_status === 'pending').length;
    const validated = validations.filter((item) => 
      item.validation_status === 'validated' || 
      item.validation_status === 'company_signed' || 
      item.validation_status === 'completed'
    ).length;
    const rejected = validations.filter((item) => item.validation_status === 'rejected').length;

    const totalValidations = pending + validated + rejected;
    const placementRate = getPercent(placed, totalStudents);
    const unplacedRate = getPercent(unplaced, totalStudents);
    const searchingRate = getPercent(searching, totalStudents);
    const validationRate = getPercent(validated, totalValidations);

    const skillDemand = Array.isArray(stats.skill_demand) ? stats.skill_demand : [];
    const topSkill = [...skillDemand].sort((a, b) => b.value - a.value)[0];

    return {
      totalStudents,
      totalCompanies,
      totalOffers,
      totalCandidates,
      placed,
      searching,
      unplaced,
      pending,
      validated,
      rejected,
      placementRate,
      unplacedRate,
      searchingRate,
      validationRate,
      totalValidationRequests: totalValidations,
      topSkill
    };
  }, [data]);

  const topCompanies = [...(data.companies || [])]
    .sort((a, b) => {
      const diff = (b.interns_count || 0) - (a.interns_count || 0);
      if (diff !== 0) return diff;
      const offersDiff = (b.offers_count || 0) - (a.offers_count || 0);
      if (offersDiff !== 0) return offersDiff;
      return (a.name || '').localeCompare(b.name || '');
    })
    .slice(0, 5);

  const recentValidations = [...(data.validations || [])]
    .sort((a, b) => {
      const dateA = new Date(a.updated_at || a.created_at || 0);
      const dateB = new Date(b.updated_at || b.created_at || 0);
      return dateB - dateA;
    })
    .slice(0, 4);

  const cards = [
    {
      label: 'Total Students',
      value: dashboardStats.totalStudents,
      cls: 'admin-blue',
      icon: '◌'
    },
    {
      label: 'Total Companies',
      value: dashboardStats.totalCompanies,
      cls: 'admin-green',
      icon: '▤'
    },
    {
      label: 'Validated',
      value: dashboardStats.validated,
      cls: 'admin-orange',
      icon: '✓'
    },
    {
      label: 'Pending',
      value: dashboardStats.pending,
      cls: 'admin-rose',
      icon: '◔'
    }
  ];

  if (loading) {
    return (
      <div className="admin-page">
        <AdminSidebar />
        <main className="admin-main">
          <AdminTopbar />
          <p style={{ padding: 40, color: 'white' }}>Loading dashboard...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <AdminSidebar />

      <main className="admin-main">
        <AdminTopbar />

        <h1 className="admin-section-title">Dashboard</h1>

        <p className="admin-section-subtitle">
          Overview of platform activity, statistics, and pending actions
        </p>

        <div className="admin-grid-4">
          {cards.map((card) => (
            <div key={card.label} className="admin-card admin-mini-card">
              <div className={`admin-stat-icon ${card.cls}`}>{card.icon}</div>

              <div>
                <h2 className="admin-stat-value">{card.value}</h2>
                <p className="admin-stat-label">{card.label}</p>
              </div>
            </div>
          ))}
        </div>

        <section className="admin-card admin-dashboard-statistics">
          <div className="admin-card-head">
            <div>
              <h3 style={{ margin: 0 }}>Platform Statistics</h3>

              <p className="admin-section-subtitle" style={{ margin: '6px 0 0' }}>
                Global view of student placement, internship validation, offers, and demand.
              </p>
            </div>

            <button
              className="admin-btn-light"
              onClick={() => navigate('/admin/statistics')}
              type="button"
            >
              Detailed Statistics
            </button>
          </div>

          <div className="admin-statistics-layout">
            <div className="admin-stat-progress-card">
              <div className="admin-stat-progress-top">
                <div>
                  <span>Placement Rate</span>
                  <strong>{dashboardStats.placementRate}%</strong>
                </div>

                <p>
                  {dashboardStats.placed} placed / {dashboardStats.totalStudents} students
                </p>
              </div>

              <div className="admin-progress-track">
                <div
                  className="admin-progress-fill admin-progress-green"
                  style={{ width: `${dashboardStats.placementRate}%` }}
                />
              </div>

              <div className="admin-stat-mini-grid">
                <div>
                  <strong>{dashboardStats.placed}</strong>
                  <span>Placed</span>
                </div>

                <div>
                  <strong>{dashboardStats.unplaced}</strong>
                  <span>Unplaced</span>
                </div>

                <div>
                  <strong>{dashboardStats.searchingRate}%</strong>
                  <span>Still searching</span>
                </div>
              </div>
            </div>

            <div className="admin-stat-progress-card">
              <div className="admin-stat-progress-top">
                <div>
                  <span>Validation Rate</span>
                  <strong>{dashboardStats.validationRate}%</strong>
                </div>

                <p>
                  {dashboardStats.validated} validated / {dashboardStats.totalValidationRequests || 0} requests
                </p>
              </div>

              <div className="admin-progress-track">
                <div
                  className="admin-progress-fill admin-progress-blue"
                  style={{ width: `${dashboardStats.validationRate}%` }}
                />
              </div>

              <div className="admin-stat-mini-grid">
                <div>
                  <strong>{dashboardStats.pending}</strong>
                  <span>Pending</span>
                </div>

                <div>
                  <strong>{dashboardStats.validated}</strong>
                  <span>Validated</span>
                </div>

                <div>
                  <strong>{dashboardStats.rejected}</strong>
                  <span>Rejected</span>
                </div>
              </div>
            </div>

            <div className="admin-stat-side-card">
              <div>
                <span>Total Offers</span>
                <strong>{dashboardStats.totalOffers}</strong>
                <p>Created by registered companies</p>
              </div>

              <div>
                <span>Total Candidates</span>
                <strong>{dashboardStats.totalCandidates}</strong>
                <p>Applications/candidates tracked</p>
              </div>

              <div>
                <span>Top Skill Demand</span>
                <strong>{dashboardStats.topSkill?.skill || '—'}</strong>
                <p>{dashboardStats.topSkill?.value || 0}% demand level</p>
              </div>
            </div>
          </div>
        </section>

        <div className="admin-grid-2 admin-dashboard-split">
          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h3 style={{ margin: 0 }}>Top Companies</h3>

                <p className="admin-section-subtitle" style={{ margin: '6px 0 0' }}>
                  Most active companies by interns and candidates
                </p>
              </div>

              <button
                className="admin-btn-light"
                onClick={() => navigate('/admin/companies')}
                type="button"
              >
                View All
              </button>
            </div>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Company</th>
                  <th>Top Offer</th>
                  <th>Interns</th>
                </tr>
              </thead>

              <tbody>
                {topCompanies.map((company, index) => (
                  <tr key={company.id}>
                    <td>{index + 1}</td>
                    <td>{company.name || 'Company Name'}</td>
                    <td>{company.top_offer_title || 'No offer yet'}</td>
                    <td>{company.interns_count || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h3 style={{ margin: 0 }}>Recent Validations</h3>

                <p className="admin-section-subtitle" style={{ margin: '6px 0 0' }}>
                  Latest internship agreement decisions
                </p>
              </div>

              <button
                className="admin-btn-light"
                onClick={() => navigate('/admin/validations')}
                type="button"
              >
                View All
              </button>
            </div>

            <div className="admin-list">
              {recentValidations.map((item) => {
                const studentName = item.application?.student?.user?.name || 'Unknown Student';
                const companyName = item.application?.offer?.company?.name || 'Unknown Company';
                const offerTitle = item.application?.offer?.title || 'Internship';
                
                // Left badge mapping: University Validation Request status
                let leftStatus = 'pending';
                let leftLabel = 'Pending';
                if (item.validation_status === 'validated' || item.validation_status === 'company_signed' || item.validation_status === 'completed') {
                  leftStatus = 'accepted'; // Matches green status-accepted style
                  leftLabel = 'Validated';
                } else if (item.validation_status === 'rejected') {
                  leftStatus = 'rejected'; // Matches red status-rejected style
                  leftLabel = 'Rejected';
                }

                // Right badge mapping: Convention Signature stages
                let rightStatus = '';
                let rightLabel = '';
                if (item.validation_status === 'validated' || item.validation_status === 'admin_validated') {
                  rightStatus = 'admin_validated';
                  rightLabel = 'Admin Signed';
                } else if (item.validation_status === 'company_signed') {
                  rightStatus = 'company_signed';
                  rightLabel = 'Company Signed';
                } else if (item.validation_status === 'completed') {
                  rightStatus = 'completed';
                  rightLabel = 'Completed';
                } else if (item.validation_status === 'rejected') {
                  rightStatus = 'rejected';
                  rightLabel = 'Rejected';
                }
                
                return (
                  <div className="admin-row-card" key={item.id}>
                    <div className="admin-row-left">
                      <div className="admin-row-title">
                        <h3>{studentName}</h3>
                        <StatusBadge status={leftStatus} label={leftLabel} />
                      </div>

                      <div className="admin-meta">
                        <span>{companyName}</span>
                        <span>{offerTitle}</span>
                        <span>{item.agreement_number}</span>
                      </div>
                    </div>

                    {item.validation_status === 'pending' ? (
                      <div className="admin-actions">
                        <button
                          className="admin-btn"
                          onClick={() => navigate('/admin/validations')}
                          type="button"
                        >
                          Validate
                        </button>

                        <button
                          className="admin-btn-danger"
                          onClick={() => setValidationStatus(item.id, 'rejected')}
                          type="button"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      rightStatus && (
                        <StatusBadge status={rightStatus} label={rightLabel} />
                      )
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
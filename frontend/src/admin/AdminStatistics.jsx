import React, { useMemo } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminTopbar from './AdminTopbar';
import { useAdmin } from '../context/AdminContext';
import '../shared/admin.css';

const colors = ['#4e9de6', '#8c78d8', '#4aa777', '#dc9c5f', '#cf6a6a', '#c56db7'];

function Ring({ value = 0, label, color, suffix = '%', sublabel }) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className="admin-skill-card">
      <div
        className="admin-ring"
        style={{
          '--value': `${safeValue * 3.6}deg`,
          '--ring-color': color
        }}
      >
        <span>
          {safeValue}
          {suffix}
        </span>
      </div>

      <div className="admin-ring-meta">
        <div className="admin-ring-label">
          {label}
        </div>

        {sublabel ? (
          <div className="admin-ring-sublabel">
            {sublabel}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SummaryRingCard({ value, title, color, suffix = '', subtitle }) {
  const safeValue = Math.max(0, Number(value) || 0);

  return (
    <div className="admin-card admin-ring-card">
      <div
        className="admin-ring"
        style={{
          '--value': `${Math.min(safeValue, 100) * 3.6}deg`,
          '--ring-color': color
        }}
      >
        <span>
          {safeValue}
          {suffix}
        </span>
      </div>

      <h3>{title}</h3>

      <p className="admin-ring-card-subtitle">
        {subtitle}
      </p>
    </div>
  );
}

export default function AdminStatistics() {
  const { data } = useAdmin();

  const students = Array.isArray(data?.students) ? data.students : [];
  const skillDemand = Array.isArray(data?.stats?.skill_demand) ? data.stats.skill_demand : [];

  const stats = useMemo(() => {
    const totalStudents = data?.stats?.total_students || 0;
    const placed = data?.stats?.placed_students || 0;
    const unplaced = data?.stats?.unplaced_students || 0;

    const internshipRate =
      totalStudents > 0 ? Math.round((placed / totalStudents) * 1000) / 10 : 0;

    const placementByCity = Object.entries(
      students.reduce((acc, student) => {
        const city = student.wilaya || student.city || 'Unknown';
        acc[city] = (acc[city] || 0) + 1;
        return acc;
      }, {})
    )
      .map(([city, value]) => ({ city, value }))
      .sort((a, b) => b.value - a.value);

    const maxCityValue = Math.max(...placementByCity.map((item) => item.value), 1);

    return {
      totalStudents,
      placed,
      unplaced,
      internshipRate,
      placementByCity,
      maxCityValue
    };
  }, [students, data?.stats]);

  return (
    <div className="admin-page">
      <AdminSidebar />

      <main className="admin-main">
        <AdminTopbar />

        <div className="admin-statistics-header">
          <div>
            <h1 className="admin-section-title">Statistics</h1>

            <p className="admin-section-subtitle">
              Monitor internship performance, skill demand, and student distribution.
            </p>
          </div>

          <div className="admin-stats-pill">
            {stats.totalStudents} students tracked
          </div>
        </div>

        <div className="admin-rings">
          <SummaryRingCard
            value={stats.placed}
            title="With Internship"
            color="#4aa777"
            subtitle="Students successfully placed"
          />

          <SummaryRingCard
            value={stats.unplaced}
            title="Without Internship"
            color="#cf6a6a"
            subtitle="Students still looking"
          />

          <SummaryRingCard
            value={stats.internshipRate}
            title="Internship Rate"
            color="#4e9de6"
            suffix="%"
            subtitle="Overall placement performance"
          />
        </div>

        <div className="admin-grid-2 admin-dashboard-split">
          <div className="admin-card">
            <div className="admin-statistics-card-head">
              <div>
                <h3>Most Demanded Skills</h3>

                <p className="admin-section-subtitle">
                  Skills with the highest market demand across the platform.
                </p>
              </div>

              <span className="admin-stats-section-pill admin-stats-section-pill-green">
                {skillDemand.length} tracked skills
              </span>
            </div>

            {skillDemand.length > 0 ? (
              <div className="admin-skill-grid">
                {skillDemand.map((item, index) => (
                  <Ring
                    key={item.skill}
                    value={item.value}
                    label={item.skill}
                    color={colors[index % colors.length]}
                    suffix="%"
                    sublabel="Demand level"
                  />
                ))}
              </div>
            ) : (
              <div className="admin-stats-empty">
                No skill demand data available yet.
              </div>
            )}
          </div>

          <div className="admin-card">
            <div className="admin-statistics-card-head">
              <div>
                <h3>Students by City</h3>

                <p className="admin-section-subtitle">
                  Distribution of students across different cities.
                </p>
              </div>

              <span className="admin-stats-section-pill admin-stats-section-pill-purple">
                {stats.placementByCity.length} cities
              </span>
            </div>

            {stats.placementByCity.length > 0 ? (
              <div className="admin-bar-chart">
                {stats.placementByCity.map((item, index) => (
                  <div className="admin-bar-row" key={item.city}>
                    <div className="admin-bar-label">
                      <span>{item.city}</span>
                      <span>{item.value}</span>
                    </div>

                    <div className="admin-bar-track">
                      <div
                        className="admin-bar-fill"
                        style={{
                          width: `${(item.value / stats.maxCityValue) * 100}%`,
                          background: colors[index % colors.length]
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="admin-stats-empty">
                No city data available yet.
              </div>
            )}
          </div>
        </div>

        <div className="admin-card admin-statistics-highlights-card">
          <div className="admin-stats-highlight-grid">
            <div className="admin-stats-highlight-card admin-stats-highlight-card-green">
              <div className="admin-stats-highlight-label">
                Placement Insight
              </div>

              <div className="admin-stats-highlight-value">
                {stats.internshipRate}%
              </div>

              <div className="admin-stats-highlight-text">
                of students currently have an internship.
              </div>
            </div>

            <div className="admin-stats-highlight-card admin-stats-highlight-card-blue">
              <div className="admin-stats-highlight-label">
                Strongest City
              </div>

              <div className="admin-stats-highlight-value">
                {stats.placementByCity[0]?.city || '—'}
              </div>

              <div className="admin-stats-highlight-text">
                {stats.placementByCity[0]?.value || 0} student
                {(stats.placementByCity[0]?.value || 0) !== 1 ? 's' : ''}
              </div>
            </div>

            <div className="admin-stats-highlight-card admin-stats-highlight-card-red">
              <div className="admin-stats-highlight-label">
                Students Waiting
              </div>

              <div className="admin-stats-highlight-value">
                {stats.unplaced}
              </div>

              <div className="admin-stats-highlight-text">
                still need internship placement.
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
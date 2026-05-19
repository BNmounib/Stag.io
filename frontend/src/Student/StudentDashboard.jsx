import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BarChart3, Building2, MapPin, Sparkles } from 'lucide-react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import './Layout.css';
import './StudentDashboard.css';
import { getApplications, getOffers, getProfile } from '../api/student';
import StatusBadge from '../shared/StatusBadge';

const getCompanyName = (item) => {
  if (!item) return 'Unknown company';

  const company = item.company || item.offer?.company;

  if (!company) return 'Unknown company';
  if (typeof company === 'string') return company;

  return company.name || item.company_name || item.offer?.company_name || 'Unknown company';
};

const getProfileSkills = (profile) =>
  Array.isArray(profile?.skills)
    ? profile.skills.map((skill) => String(skill).trim()).filter(Boolean)
    : String(profile?.skills || '')
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean);

const scoreOffer = (offer, profile) => {
  const profileSkills = getProfileSkills(profile).map((skill) => skill.toLowerCase());
  const offerSkills = Array.isArray(offer.tech)
    ? offer.tech
    : Array.isArray(offer.skills)
      ? offer.skills
      : [];

  const matchedSkills = offerSkills.filter((skill) =>
    profileSkills.some((profileSkill) => {
      const offerSkill = String(skill).toLowerCase();
      return profileSkill.includes(offerSkill) || offerSkill.includes(profileSkill);
    })
  );

  const specialityMatch =
    profile?.speciality &&
    offer?.speciality &&
    String(profile.speciality).toLowerCase() === String(offer.speciality).toLowerCase();

  const locationMatch =
    profile?.wilaya &&
    offer?.location &&
    String(profile.wilaya).toLowerCase() === String(offer.wilaya).toLowerCase();

  const score = Math.min(
    97,
    62 +
      matchedSkills.length * 12 +
      (specialityMatch ? 15 : 0) +
      (locationMatch ? 6 : 0)
  );

  return {
    ...offer,
    matchScore: Math.max(score, 68),
    matchedSkills
  };
};

export default function StudentDashboard() {
  const [offers, setOffers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [offersData, appsData, profileData] = await Promise.all([
          getOffers(),
          getApplications(),
          getProfile()
        ]);
        setOffers(offersData);
        setApplications(appsData);
        // Backend now returns flat normalized profile
        setProfile(profileData);
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    const refreshProfile = () => fetchData();
    window.addEventListener("stagio:profileUpdated", refreshProfile);

    return () => {
      window.removeEventListener("stagio:profileUpdated", refreshProfile);
    };
  }, []);

  const stats = useMemo(() => {
    const applied = applications.filter((item) => item.status !== 'saved');

    return [
      {
        title: 'Applications',
        value: applied.length,
        color: 'blue',
        icon: '🗂'
      },
      {
        title: 'Accepted',
        value: applications.filter((item) =>
          ['accepted', 'company_accepted', 'admin_validated', 'company_signed', 'student_signed', 'completed'].includes(item.status)
        ).length,
        color: 'green',
        icon: '✓'
      },
      {
        title: 'Interviews',
        value: applications.filter((item) => item.status === 'interview').length,
        color: 'orange',
        icon: '✉'
      }
    ];
  }, [applications]);

  const completionData = useMemo(() => {
    const checks = [
      {
        label: 'Personal details',
        done: Boolean(profile.fullName && profile.email && profile.phone)
      },
      {
        label: 'Academic info',
        done: Boolean(profile.speciality && profile.university && profile.education)
      },
      {
        label: 'Skills',
        done: Boolean(profile.skills)
      },
      {
        label: 'Links',
        done: Boolean(profile.github && profile.portfolio)
      },
      {
        label: 'Experience',
        done: Boolean((profile.experiences || []).some(exp => exp.company || exp.title))
      },
      {
        label: 'Profile image',
        done: Boolean(profile.photo)
      }
    ];

    const completion = Math.round(
      (checks.filter((item) => item.done).length / checks.length) * 100
    );

    return { completion, checks };
  }, [profile]);

  const smartMatches = useMemo(() => {
    return offers
      .filter((offer) => offer.status !== 'closed')
      .map((offer) => scoreOffer(offer, profile))
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [offers, profile]);

  const topMatch = smartMatches[0] || null;
  const otherMatches = smartMatches.slice(1, 3);

  const latestOffers = [...offers].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 3);
  const recentApplications = applications.slice(0, 3);

  return (
    <div className="sp-page">
      <Sidebar />

      <main className="sp-main">
        <Topbar />

        <div className="sp-title">
          <h1>Dashboard</h1>
          <p>Track your applications and discover new opportunities.</p>
        </div>

        <section className="dash-stats">
          {stats.map((item) => (
            <article className="sp-card sp-hover dash-stat" key={item.title}>
              <div className={`dash-stat-icon ${item.color}`}>
                {item.icon}
              </div>
              <h3>{item.value}</h3>
              <p>{item.title}</p>
            </article>
          ))}
        </section>

        <section className="dash-grid-two">
          <article className="sp-card sp-hover dash-panel">
            <div className="dash-panel-head">
              <div>
                <h3>CV Readiness</h3>
                <p>Prepare your documentation for companies.</p>
              </div>
            </div>

            <div className="dash-profile-box">
              <div className="dash-profile-top">
                <div>
                  <span>Profile completion</span>
                  <strong>{completionData.completion}%</strong>
                </div>

                <div
                  className="dash-ring"
                  style={{ ['--value']: `${completionData.completion * 3.6}deg` }}
                >
                  <span>{completionData.completion}%</span>
                </div>
              </div>

              <div className="dash-progress">
                <div style={{ width: `${completionData.completion}%` }} />
              </div>

              <div className="dash-checklist">
                {completionData.checks.map((item) => (
                  <div
                    className={`dash-check-item ${item.done ? 'done' : ''}`}
                    key={item.label}
                  >
                    <span>{item.done ? '✓' : '○'}</span>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>

              <button
                className="sp-btn-secondary"
                onClick={() => navigate('/student/profile/edit')}
              >
                Update profile
              </button>
            </div>

            <div className="dash-doc-actions">
              <button
                className="sp-btn-secondary"
                onClick={() => window.open(profile.github || '#', '_blank')}
              >
                GitHub
              </button>

              <button
                className="sp-btn-secondary"
                onClick={() => window.open(profile.portfolio || '#', '_blank')}
              >
                Portfolio
              </button>

              <button
                className="sp-btn-secondary"
                onClick={() => navigate('/student/profile-preview')}
              >
                CV Preview
              </button>
            </div>
          </article>

          <article className="sp-card sp-hover dash-panel dash-smart-match-panel">
            <div className="dash-panel-head">
              <div>
                <h3>Smart Match</h3>
                <p>Recommended internship based on your profile.</p>
              </div>

              <button
                className="sp-btn-secondary"
                onClick={() => navigate('/student/offers')}
              >
                Explore
              </button>
            </div>

            {topMatch ? (
              <>
                <div className="dash-smart-feature">
                  <div className="dash-smart-logo">
                    <Sparkles size={30} />
                  </div>

                  <div className="dash-smart-main">
                    <div className="dash-smart-title-row">
                      <div>
                        <h4>{topMatch.title}</h4>
                        <strong>{getCompanyName(topMatch)}</strong>
                      </div>

                      <div className="dash-match-score">
                        <span>{topMatch.matchScore}%</span>
                        <small>Match</small>
                      </div>
                    </div>

                    <div className="dash-smart-meta">
                      <span><MapPin size={14} />{topMatch.wilaya || 'Not specified'}</span>
                      <span>
                        <Building2 size={14} />
                        {topMatch.internship_type || 'Not specified'}
                      </span>
                    </div>

                    <div className="dash-smart-skills">
                      {(topMatch.matchedSkills.length
                        ? topMatch.matchedSkills
                        : topMatch.skills || []
                      )
                        .slice(0, 3)
                        .map((skill) => (
                          <span key={skill}>{skill}</span>
                        ))}
                    </div>

                    <p className="dash-smart-reason">
                      <strong>Why it fits:</strong>{' '}
                      Your profile matches this opportunity based on your skills and speciality.
                    </p>

                    <button
                      className="dash-smart-view-btn"
                      onClick={() => navigate('/student/offers')}
                    >
                      View offer
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>

                <div className="dash-other-matches">
                  <div className="dash-other-title">
                    <span>Other good matches</span>
                    <div />
                  </div>

                  <div className="dash-other-grid">
                    {otherMatches.map((offer, index) => (
                      <button
                        type="button"
                        className="dash-other-card"
                        key={offer.id}
                        onClick={() => navigate('/student/offers')}
                      >
                        <div className={`dash-other-icon ${index === 0 ? 'purple' : 'orange'}`}>
                          {index === 0 ? <Sparkles size={18} /> : <BarChart3 size={18} />}
                        </div>

                        <div>
                          <strong>{offer.title}</strong>
                          <span>{offer.matchScore}% Match</span>
                        </div>

                        <ArrowRight size={17} />
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="dash-smart-empty">
                <h4>No recommendations yet</h4>
                <p>Complete your profile to get better internship matches.</p>
                <button
                  className="sp-btn-secondary"
                  onClick={() => navigate('/student/profile/edit')}
                >
                  Complete profile
                </button>
              </div>
            )}
          </article>
        </section>

        <section className="dash-grid-two">
          <article className="sp-card sp-hover dash-panel">
            <div className="dash-panel-head">
              <div>
                <h3>Latest offers</h3>
                <p>Recently posted internship opportunities.</p>
              </div>

              <button
                className="sp-btn-secondary"
                onClick={() => navigate('/student/offers')}
              >
                Explore
              </button>
            </div>

            <div className="dash-table dash-table-four">
              <div className="dash-table-head">
                <span>Company</span>
                <span>Position</span>
                <span>Location</span>
                <span>Type</span>
              </div>

              {latestOffers.map((offer) => (
                <div className="dash-table-row" key={offer.id}>
                  <span>{getCompanyName(offer)}</span>
                  <span>{offer.title}</span>
                  <span>{offer.wilaya || 'Not specified'}</span>
                  <span>{offer.internship_type || 'Not specified'}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="sp-card sp-hover dash-panel">
            <div className="dash-panel-head">
              <div>
                <h3>Recent applications</h3>
                <p>Latest activity on your applications.</p>
              </div>

              <button
                className="sp-btn-secondary"
                onClick={() => navigate('/student/application')}
              >
                View all
              </button>
            </div>

            <div className="dash-table dash-table-three">
              <div className="dash-table-head">
                <span>Company</span>
                <span>Position</span>
                <span>Status</span>
              </div>

              {recentApplications.map((app) => (
                <div className="dash-table-row" key={app.id}>
                  <span>{getCompanyName(app)}</span>
                  <span>{app.offer?.title || app.title || 'Internship'}</span>
                  <StatusBadge status={app.status} />
                </div>
              ))}
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}
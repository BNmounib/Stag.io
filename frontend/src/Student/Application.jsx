import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  Search,
  X
} from 'lucide-react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import './Layout.css';
import './Application.css';
import {
  getApplications,
  getOffers,
  applyToOffer,
  unsaveOffer
} from '../api/student';
import StatusBadge from '../shared/StatusBadge';
import EmptyState from '../shared/EmptyState';
import LoadingBlock from '../shared/LoadingBlock';

const FILTERS = ['all', 'accepted', 'interview', 'rejected', 'pending', 'saved'];

const normalizeText = (value) => String(value || '').toLowerCase();

const normalizeApplicationStatus = (status) => {
  const value = String(status || 'pending').toLowerCase();

  /*
    Backend can return "completed" after the application is finalized.
    In Student Applications UI, completed should behave like accepted.
  */
  if (value === 'completed') return 'accepted';

  /*
    Optional aliases, just in case backend sends other accepted-like values.
  */
  if (value === 'admin_validated') return 'accepted';
  if (value === 'validated') return 'accepted';
  if (value === 'approved') return 'accepted';

  /*
    Optional aliases for interview.
  */
  if (value === 'interview_scheduled') return 'interview';
  if (value === 'interviewed') return 'interview';

  return value;
};

const getApplicationStatusLabel = (status) => {
  const normalized = normalizeApplicationStatus(status);

  if (normalized === 'accepted') return 'Accepted';
  if (normalized === 'pending') return 'Pending';
  if (normalized === 'rejected') return 'Rejected';
  if (normalized === 'interview') return 'Interview';
  if (normalized === 'saved') return 'Saved';

  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const getFilterLabel = (filter) => {
  if (filter === 'all') return 'All';
  if (filter === 'accepted') return 'Accepted';
  if (filter === 'interview') return 'Interview';
  if (filter === 'rejected') return 'Rejected';
  if (filter === 'pending') return 'Pending';
  if (filter === 'saved') return 'Saved';

  return filter;
};

const getCompanyName = (item) => {
  if (!item) return 'Unknown company';

  const company = item.company || item.offer?.company;

  if (!company) return 'Unknown company';
  if (typeof company === 'string') return company;

  return company.name || company.company_name || 'Unknown company';
};

const getApplicationOffer = (application, offers) => {
  if (application.offer) return application.offer;

  const byId = offers.find((offer) => {
    return offer.id === application.offer_id || offer.id === application.offerId;
  });

  if (byId) return byId;

  return offers.find((offer) => {
    return (
      normalizeText(offer.company?.name) === normalizeText(application.company) &&
      normalizeText(offer.title) === normalizeText(application.position)
    );
  });
};

const getWorkMode = (item, offer) => {
  return (
    item.workMode ||
    item.mode ||
    offer?.workMode ||
    offer?.mode ||
    offer?.workModeType ||
    offer?.type ||
    item.type ||
    'Not specified'
  );
};

const getInternshipType = (item, offer) => {
  return (
    item.internshipType ||
    offer?.internshipType ||
    offer?.type ||
    item.type ||
    'Not specified'
  );
};

const getSalary = (item, offer) => {
  return (
    item.salary ||
    offer?.salary ||
    offer?.stipend ||
    offer?.remuneration ||
    'Not specified'
  );
};

const getWebsite = (item, offer) => {
  return (
    item.website ||
    offer?.website ||
    offer?.companyWebsite ||
    offer?.url ||
    'Not specified'
  );
};

const getOfferDescription = (item, offer) => {
  return (
    item.description ||
    offer?.description ||
    `${item.company || offer?.company || 'The company'} is offering an internship opportunity for students who want practical experience in ${offer?.speciality || item.speciality || 'this field'}.`
  );
};

const getInterviewData = (application, offer) => {
  const source =
    application.interview ||
    application.interview_details ||
    application.interviewData ||
    offer?.interview ||
    null;

  if (source) {
    return {
      type: source.type || source.interview_type || source.interviewType || 'Online',
      date: source.date || source.interview_date || source.interviewDate || '',
      time: source.time || source.interview_time || source.interviewTime || '',
      meetingLink: source.meetingLink || source.interview_link || source.link || source.url || '',
      location: source.location || source.interview_location || source.address || '',
      message: source.message || source.interview_message || source.note || ''
    };
  }

  if (
    application.interview_date ||
    application.interview_time ||
    application.interview_type ||
    application.interview_link ||
    application.interview_location ||
    application.interview_message
  ) {
    return {
      type: application.interview_type || 'Online',
      date: application.interview_date || '',
      time: application.interview_time || '',
      meetingLink: application.interview_link || '',
      location: application.interview_location || '',
      message: application.interview_message || ''
    };
  }

  return null;
};

const getApplicationDetails = (application, offer) => {
  const currentOffer = offer || application.offer;

  const rawStatus = application.status || 'pending';
  const normalizedStatus = normalizeApplicationStatus(rawStatus);

  return {
    id: application.id,
    offerId: application.offer_id || currentOffer?.id || application.id,
    title: application.position || application.title || currentOffer?.title || 'Internship offer',
    company: application.company || currentOffer?.company?.name || 'Company not specified',
    location: application.location || currentOffer?.wilaya || 'Not specified',

    status: normalizedStatus,
    rawStatus,
    statusLabel: getApplicationStatusLabel(rawStatus),

    appliedDate: application.applied_at
      ? new Date(application.applied_at).toLocaleDateString()
      : 'Not specified',

    updatedDate: application.updated_at
      ? new Date(application.updated_at).toLocaleDateString()
      : 'Not specified',

    note: application.note || application.notes || 'No notes yet.',
    speciality: application.speciality || currentOffer?.speciality || 'Not specified',
    internshipType: getInternshipType(application, currentOffer),
    workMode: getWorkMode(application, currentOffer),
    salary: getSalary(application, currentOffer),
    website: getWebsite(application, currentOffer),
    deadline: application.deadline || currentOffer?.deadline || 'Not specified',

    date: currentOffer?.created_at
      ? new Date(currentOffer.created_at).toLocaleDateString()
      : 'Not specified',

    skills: Array.isArray(application.skills)
      ? application.skills
      : Array.isArray(currentOffer?.skills)
        ? currentOffer.skills
        : [],

    matchScore: application.matchScore || currentOffer?.matchScore || null,
    description: getOfferDescription(application, currentOffer),
    interview: getInterviewData(application, currentOffer)
  };
};

function InterviewDetails({ interview }) {
  if (!interview) return null;

  const type = interview.type || interview.interviewType || 'Online';
  const isOnline = normalizeText(type).includes('online');
  const link = interview.meetingLink || interview.link || interview.url || '';
  const location = interview.location || interview.address || '';

  return (
    <section className="app-modal-section app-interview-section">
      <div className="app-modal-section-head">
        <h3>Interview details</h3>
        <span>{type}</span>
      </div>

      <div className="app-interview-grid">
        <div>
          <strong>Date</strong>
          <span>{interview.date || 'Not specified'}</span>
        </div>

        <div>
          <strong>Time</strong>
          <span>{interview.time || 'Not specified'}</span>
        </div>

        <div>
          <strong>{isOnline ? 'Meeting link' : 'Location'}</strong>

          {isOnline && link ? (
            <a href={link} target="_blank" rel="noreferrer">
              Join meeting
              <ExternalLink size={14} />
            </a>
          ) : (
            <span>{isOnline ? 'Not specified' : location || 'Not specified'}</span>
          )}
        </div>
      </div>

      {interview.message ? (
        <p className="app-interview-message">{interview.message}</p>
      ) : null}
    </section>
  );
}

export default function Application() {
  const [applications, setApplications] = useState([]);
  const [offers, setOffers] = useState([]);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appsData, offersData] = await Promise.all([
          getApplications(),
          getOffers()
        ]);

        setApplications(appsData);
        setOffers(offersData);
      } catch (error) {
        console.error('Failed to fetch applications', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  async function applySavedOffer(item) {
    if (!item || item.status !== 'saved') return;

    const offerId = item.offerId || item.id;

    try {
      await applyToOffer(offerId);

      const [appsData, offersData] = await Promise.all([
        getApplications(),
        getOffers()
      ]);

      setApplications(appsData);
      setOffers(offersData);

      const updatedItem = appsData.find((application) => {
        return application.offer_id === offerId || application.id === item.id;
      });

      if (updatedItem) {
        const updatedOffer = offersData.find((offer) => offer.id === offerId);
        setSelected(getApplicationDetails(updatedItem, updatedOffer));
      }
    } catch (error) {
      console.error('Application failed', error);
    }
  }

  const enrichedApplications = useMemo(() => {
    return applications.map((application) => {
      const offer = getApplicationOffer(application, offers);
      return getApplicationDetails(application, offer);
    });
  }, [applications, offers]);

  const filtered = useMemo(() => {
    return enrichedApplications.filter((item) => {
      const q = search.trim().toLowerCase();

      const matchesSearch = [
        item.company,
        item.title,
        item.location,
        item.speciality,
        item.internshipType,
        item.workMode,
        item.status,
        item.statusLabel
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);

      const matchesFilter =
        activeFilter === 'all' ? true : item.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [enrichedApplications, search, activeFilter]);

  return (
    <div className="sp-page">
      <Sidebar />

      <main className="sp-main">
        <Topbar />

        <div className="sp-title">
          <h1>Applications</h1>
          <p>All offers you applied for, with status, notes, and interview details.</p>
        </div>

        <div className="app-search-field">
          <Search size={20} className="app-search-icon" />

          <input
            type="text"
            placeholder="Search by company name, position, location..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="app-filters">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`app-filter-btn ${activeFilter === filter ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter)}
            >
              {getFilterLabel(filter)}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingBlock label="Loading applications..." />
        ) : (
          <div className="app-list">
            {filtered.length ? (
              filtered.map((item) => (
                <article
                  className="sp-card sp-hover app-card app-offer-style-card"
                  key={`${item.id}-${item.status}`}
                  onClick={() => setSelected(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') setSelected(item);
                  }}
                >
                  <div className="app-card-main">
                    <div className="app-card-title">
                      <h3>{item.title}</h3>

                      <div className="app-status-wrap">
                        <StatusBadge status={item.status} label={item.statusLabel} />
                      </div>
                    </div>

                    <p className="app-company-name">{getCompanyName(item)}</p>

                    <div className="app-meta">
                      <span>
                        <MapPin size={14} />
                        {item.location}
                      </span>

                      <span>
                        <Calendar size={14} />
                        Applied: {item.appliedDate}
                      </span>

                      <span>
                        <Clock size={14} />
                        Updated: {item.updatedDate}
                      </span>

                      <span>
                        <Briefcase size={14} />
                        {item.workMode}
                      </span>
                    </div>

                    {item.skills.length ? (
                      <div className="app-skill-row">
                        {item.skills.slice(0, 4).map((skill) => (
                          <span key={skill}>{skill}</span>
                        ))}
                      </div>
                    ) : null}

                    <div className="app-note-preview">
                      <strong>Note:</strong> {item.note}
                    </div>

                    {item.status === 'interview' && item.interview ? (
                      <div className="app-interview-preview">
                        <span>Interview scheduled</span>
                        <strong>
                          {item.interview.type || 'Online'} ·{' '}
                          {item.interview.date || 'Date not specified'} ·{' '}
                          {item.interview.time || 'Time not specified'}
                        </strong>
                      </div>
                    ) : null}
                  </div>

                  <div className="app-card-actions">
                    {item.matchScore ? (
                      <span className="app-match-chip">{item.matchScore}% match</span>
                    ) : null}

                    {item.status === 'saved' ? (
                      <>
                        <button
                          type="button"
                          className="sp-btn-primary app-apply-btn"
                          onClick={(event) => {
                            event.stopPropagation();
                            applySavedOffer(item);
                          }}
                        >
                          Apply Now
                        </button>

                        <button
                          type="button"
                          className="sp-btn-secondary"
                          onClick={async (event) => {
                            event.stopPropagation();

                            try {
                              await unsaveOffer(item.offerId || item.id);

                              const appsData = await getApplications();
                              setApplications(appsData);

                              if (selected?.id === item.id) setSelected(null);
                            } catch (error) {
                              console.error('Unsave failed', error);
                            }
                          }}
                        >
                          Unsave
                        </button>
                      </>
                    ) : null}

                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={(event) => {
                        event.stopPropagation();
                        setSelected(item);
                      }}
                    >
                      View details
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <EmptyState
                title="No applications found"
                description="Try another filter or apply to a new internship offer."
              />
            )}
          </div>
        )}

        {selected ? (
          <div
            className="app-modal-overlay"
            onClick={() => setSelected(null)}
          >
            <section
              className="app-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="app-modal-head">
                <div>
                  <p className="app-modal-kicker">Application details</p>
                  <h2>{selected.title}</h2>
                  <p>{getCompanyName(selected)}</p>
                </div>

                <button
                  type="button"
                  className="app-modal-close"
                  onClick={() => setSelected(null)}
                >
                  <X size={18} />
                  Close
                </button>
              </div>

              <div className="app-modal-grid">
                <div className="app-detail-box">
                  <span>Location</span>
                  <strong>{selected.location}</strong>
                </div>

                <div className="app-detail-box app-detail-status-box">
                  <span>Status</span>

                  <div className="app-status-wrap app-status-wrap-modal">
                    <StatusBadge status={selected.status} label={selected.statusLabel} />
                  </div>
                </div>

                <div className="app-detail-box">
                  <span>Speciality</span>
                  <strong>{selected.speciality}</strong>
                </div>

                <div className="app-detail-box">
                  <span>Internship type</span>
                  <strong>{selected.internshipType}</strong>
                </div>

                <div className="app-detail-box">
                  <span>Work mode</span>
                  <strong>{selected.workMode}</strong>
                </div>

                <div className="app-detail-box">
                  <span>Salary</span>
                  <strong>{selected.salary}</strong>
                </div>

                <div className="app-detail-box">
                  <span>Applied date</span>
                  <strong>{selected.appliedDate}</strong>
                </div>

                <div className="app-detail-box">
                  <span>Deadline</span>
                  <strong>{selected.deadline}</strong>
                </div>

                <div className="app-detail-box">
                  <span>Website</span>

                  {selected.website !== 'Not specified' ? (
                    <a href={selected.website} target="_blank" rel="noreferrer">
                      Open website
                    </a>
                  ) : (
                    <strong>Not specified</strong>
                  )}
                </div>
              </div>

              <section className="app-modal-section">
                <h3>Company / offer description</h3>
                <p>{selected.description}</p>
              </section>

              <section className="app-modal-section">
                <h3>Application note</h3>
                <p>{selected.note}</p>
              </section>

              {selected.skills.length ? (
                <section className="app-modal-section">
                  <h3>Required skills</h3>

                  <div className="app-modal-skills">
                    {selected.skills.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>
                </section>
              ) : null}

              {selected.status === 'saved' ? (
                <div className="app-modal-actions">
                  <button
                    type="button"
                    className="sp-btn-primary app-apply-btn"
                    onClick={() => applySavedOffer(selected)}
                  >
                    Apply Now
                  </button>
                </div>
              ) : null}

              <InterviewDetails interview={selected.interview} />
            </section>
          </div>
        ) : null}
      </main>
    </div>
  );
}
import React, { useEffect, useMemo, useState } from 'react';
import CompanySidebar from './CompanySidebar';
import CompanyTopbar from './CompanyTopbar';
import { useCompany } from '../context/CompanyContext';
import { getOffers, createOffer, updateOffer, deleteOffer } from '../api/company';
import './company.css';
import EmptyState from '../shared/EmptyState';
import StatusBadge from '../shared/StatusBadge';
import LoadingBlock from '../shared/LoadingBlock';

const ALL = 'all';

const ALGERIA_WILAYAS = [
  { code: '01', name: 'Adrar' }, { code: '02', name: 'Chlef' }, { code: '03', name: 'Laghouat' }, { code: '04', name: 'Oum El Bouaghi' },
  { code: '05', name: 'Batna' }, { code: '06', name: 'Béjaïa' }, { code: '07', name: 'Biskra' }, { code: '08', name: 'Béchar' },
  { code: '09', name: 'Blida' }, { code: '10', name: 'Bouira' }, { code: '11', name: 'Tamanrasset' }, { code: '12', name: 'Tébessa' },
  { code: '13', name: 'Tlemcen' }, { code: '14', name: 'Tiaret' }, { code: '15', name: 'Tizi Ouzou' }, { code: '16', name: 'Algiers' },
  { code: '17', name: 'Djelfa' }, { code: '18', name: 'Jijel' }, { code: '19', name: 'Sétif' }, { code: '20', name: 'Saïda' },
  { code: '21', name: 'Skikda' }, { code: '22', name: 'Sidi Bel Abbès' }, { code: '23', name: 'Annaba' }, { code: '24', name: 'Guelma' },
  { code: '25', name: 'Constantine' }, { code: '26', name: 'Médéa' }, { code: '27', name: 'Mostaganem' }, { code: '28', name: "M'Sila" },
  { code: '29', name: 'Mascara' }, { code: '30', name: 'Ouargla' }, { code: '31', name: 'Oran' }, { code: '32', name: 'El Bayadh' },
  { code: '33', name: 'Illizi' }, { code: '34', name: 'Bordj Bou Arréridj' }, { code: '35', name: 'Boumerdès' }, { code: '36', name: 'El Tarf' },
  { code: '37', name: 'Tindouf' }, { code: '38', name: 'Tissemsilt' }, { code: '39', name: 'El Oued' }, { code: '40', name: 'Khenchela' },
  { code: '41', name: 'Souk Ahras' }, { code: '42', name: 'Tipaza' }, { code: '43', name: 'Mila' }, { code: '44', name: 'Aïn Defla' },
  { code: '45', name: 'Naâma' }, { code: '46', name: 'Aïn Témouchent' }, { code: '47', name: 'Ghardaïa' }, { code: '48', name: 'Relizane' },
  { code: '49', name: 'Timimoun' }, { code: '50', name: 'Bordj Badji Mokhtar' }, { code: '51', name: 'Ouled Djellal' }, { code: '52', name: 'Béni Abbès' },
  { code: '53', name: 'In Salah' }, { code: '54', name: 'In Guezzam' }, { code: '55', name: 'Touggourt' }, { code: '56', name: 'Djanet' },
  { code: '57', name: 'El Meghaier' }, { code: '58', name: 'El Meniaa' }
];

const blankOffer = {
  title: '',
  wilaya: '',
  phone: '',
  status: 'open',
  internship_type: 'PFE',
  work_mode: 'on-site',
  salary: '',
  tech: '',
  deadline: '',
  website: '',
  description: ''
};

const formatDeadline = (value) => {
  if (!value) return 'None';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString('en-GB');
};

const parseTechStack = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  const raw = String(value).trim();

  try {
    const parsed = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      return parsed
        .map((item) => String(item).trim())
        .filter(Boolean);
    }
  } catch (error) {
    // fallback to comma split
  }

  return raw
    .split(',')
    .map((item) =>
      item
        .replace(/^\[/, '')
        .replace(/\]$/, '')
        .replace(/^"+/, '')
        .replace(/"+$/, '')
        .trim()
    )
    .filter(Boolean);
};

const validateOfferForm = (form) => {
  const errors = {};

  if (!form.title.trim()) {
    errors.title = 'Offer title is required.';
  }

  if (!form.wilaya) {
    errors.wilaya = 'Please select a wilaya.';
  }

  if (!form.phone.trim()) {
    errors.phone = 'Company number is required.';
  }

  if (!form.tech.trim()) {
    errors.tech = 'Tech stack is required.';
  }

  if (!form.deadline) {
    errors.deadline = 'Deadline is required.';
  }

  if (!form.description.trim()) {
    errors.description = 'Description is required.';
  }

  return errors;
};

export default function CompanyOffers() {
  const { refreshStats } = useCompany();

  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState(blankOffer);
  const [editingId, setEditingId] = useState(null);
  const [selectedStatsOffer, setSelectedStatsOffer] = useState(null);

  const [formErrors, setFormErrors] = useState({});
  const [formMessage, setFormMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState(ALL);
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [internshipTypeFilter, setInternshipTypeFilter] = useState(ALL);
  const [workModeFilter, setWorkModeFilter] = useState(ALL);
  const [techFilter, setTechFilter] = useState('');

  const fetchOffersData = async () => {
    try {
      const data = await getOffers();
      setOffers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch offers', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffersData();
  }, []);

  const updateFormField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value
    }));

    setFormErrors((current) => {
      if (!current[field]) return current;

      const next = { ...current };
      delete next[field];
      return next;
    });

    setFormMessage('');
  };

  const filtered = useMemo(() => {
    const searchValue = search.toLowerCase().trim();
    const techSearch = techFilter.toLowerCase().trim();

    return offers.filter((offer) => {
      const techList = parseTechStack(offer.tech).join(' ');

      const haystack = [
        offer.title,
        offer.wilaya,
        offer.description,
        techList
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch = !searchValue || haystack.includes(searchValue);
      const matchesTech = !techSearch || techList.toLowerCase().includes(techSearch);
      const matchesLocation = locationFilter === ALL || offer.wilaya === locationFilter;
      const matchesStatus = statusFilter === ALL || offer.status === statusFilter;
      const matchesInternshipType = internshipTypeFilter === ALL || offer.internship_type === internshipTypeFilter;
      const matchesWorkMode = workModeFilter === ALL || offer.work_mode === workModeFilter;

      return (
        matchesSearch &&
        matchesTech &&
        matchesLocation &&
        matchesStatus &&
        matchesInternshipType &&
        matchesWorkMode
      );
    });
  }, [
    offers,
    search,
    locationFilter,
    statusFilter,
    internshipTypeFilter,
    workModeFilter,
    techFilter
  ]);

  const activeFilterCount = useMemo(() => {
    let count = 0;

    if (locationFilter !== ALL) count += 1;
    if (statusFilter !== ALL) count += 1;
    if (internshipTypeFilter !== ALL) count += 1;
    if (workModeFilter !== ALL) count += 1;
    if (techFilter.trim()) count += 1;

    return count;
  }, [locationFilter, statusFilter, internshipTypeFilter, workModeFilter, techFilter]);

  const resetFilters = () => {
    setSearch('');
    setLocationFilter(ALL);
    setStatusFilter(ALL);
    setInternshipTypeFilter(ALL);
    setWorkModeFilter(ALL);
    setTechFilter('');
  };

  const submitOffer = async () => {
    const errors = validateOfferForm(form);

    if (Object.keys(errors).length) {
      setFormErrors(errors);
      setFormMessage('Please complete the required fields before creating the offer.');

      setTimeout(() => {
        const firstField = Object.keys(errors)[0];
        const element = document.querySelector(`[name="${firstField}"]`);

        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.focus();
        }
      }, 50);

      return;
    }

    setSubmitting(true);
    setFormMessage('');

    try {
      if (editingId) {
        await updateOffer(editingId, form);
        setFormMessage('Offer updated successfully.');
      } else {
        await createOffer(form);
        setFormMessage('Offer created successfully.');
      }

      setForm(blankOffer);
      setFormErrors({});
      setEditingId(null);
      fetchOffersData();
      refreshStats();
    } catch (error) {
      console.error('Failed to submit offer', error);

      const backendMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Failed to save the offer. Please check the form and try again.';

      setFormMessage(backendMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const loadOffer = (offer) => {
    setForm({
      title: offer.title || '',
      wilaya: offer.wilaya || '',
      phone: offer.phone || '',
      status: offer.status || 'open',
      internship_type: offer.internship_type || 'PFE',
      work_mode: offer.work_mode || 'on-site',
      salary: offer.salary || '',
      tech: parseTechStack(offer.tech).join(', '),
      deadline: offer.deadline ? String(offer.deadline).slice(0, 10) : '',
      website: offer.website || '',
      description: offer.description || ''
    });

    setFormErrors({});
    setFormMessage('');
    setEditingId(offer.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditing = () => {
    setEditingId(null);
    setForm(blankOffer);
    setFormErrors({});
    setFormMessage('');
  };

  const handleRemove = async (id) => {
    if (!window.confirm('Are you sure you want to delete this offer?')) return;

    try {
      await deleteOffer(id);
      fetchOffersData();
      refreshStats();
    } catch (error) {
      console.error('Failed to delete offer', error);
    }
  };

  if (loading) {
    return (
      <div className="company-page">
        <CompanySidebar />

        <main className="company-main">
          <CompanyTopbar />
          <LoadingBlock label="Loading offers..." />
        </main>
      </div>
    );
  }

  return (
    <div className="company-page">
      <CompanySidebar />

      <main className="company-main">
        <CompanyTopbar />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20,
            gap: 12,
            flexWrap: 'wrap'
          }}
        >
          <div>
            <h1 className="company-section-title">My Offers</h1>
            <p className="company-section-subtitle">
              Create and manage your recruitment offers
            </p>
          </div>

          {editingId && (
            <button
              type="button"
              className="company-btn-light"
              onClick={handleCancelEditing}
            >
              Cancel Editing
            </button>
          )}
        </div>

        <div className="company-card" style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 22, margin: '0 0 24px', color: '#1a3d2e' }}>
            {editingId ? 'Edit Offer' : 'Create New Offer'}
          </h2>

          {formMessage ? (
            <div
              className={`company-form-alert ${
                Object.keys(formErrors).length ? 'error' : 'success'
              }`}
            >
              {formMessage}
            </div>
          ) : null}

          <div className="company-form-grid">
            <div className="company-form-group">
              <label>
                Title <span className="company-required">*</span>
              </label>

              <input
                name="title"
                className={`company-input ${formErrors.title ? 'company-input-error' : ''}`}
                value={form.title}
                onChange={(e) => updateFormField('title', e.target.value)}
                placeholder="e.g. Full Stack Web Developer"
              />

              {formErrors.title ? (
                <span className="company-field-error">{formErrors.title}</span>
              ) : null}
            </div>

            <div className="company-form-group">
              <label>
                Location / Wilaya <span className="company-required">*</span>
              </label>

              <select
                name="wilaya"
                className={`company-input ${formErrors.wilaya ? 'company-input-error' : ''}`}
                value={form.wilaya}
                onChange={(e) => updateFormField('wilaya', e.target.value)}
              >
                <option value="">Select Wilaya</option>
                {ALGERIA_WILAYAS.map((w) => (
                  <option key={w.code} value={w.name}>
                    {w.code} - {w.name}
                  </option>
                ))}
              </select>

              {formErrors.wilaya ? (
                <span className="company-field-error">{formErrors.wilaya}</span>
              ) : null}
            </div>

            <div className="company-form-group">
              <label>
                Company Number <span className="company-required">*</span>
              </label>

              <input
                name="phone"
                className={`company-input ${formErrors.phone ? 'company-input-error' : ''}`}
                value={form.phone}
                onChange={(e) => updateFormField('phone', e.target.value)}
                placeholder="Contact number for this offer"
              />

              {formErrors.phone ? (
                <span className="company-field-error">{formErrors.phone}</span>
              ) : null}
            </div>

            <div className="company-form-group">
              <label>Status</label>

              <select
                name="status"
                className="company-input"
                value={form.status}
                onChange={(e) => updateFormField('status', e.target.value)}
              >
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="company-form-group">
              <label>Internship Type</label>

              <select
                name="internship_type"
                className="company-input"
                value={form.internship_type}
                onChange={(e) => updateFormField('internship_type', e.target.value)}
              >
                <option value="PFE">PFE</option>
                <option value="Summer Internship">Summer Internship</option>
                <option value="Observation Internship">Observation Internship</option>
              </select>
            </div>

            <div className="company-form-group">
              <label>Work Mode</label>

              <select
                name="work_mode"
                className="company-input"
                value={form.work_mode}
                onChange={(e) => updateFormField('work_mode', e.target.value)}
              >
                <option value="on-site">On-site</option>
                <option value="hybrid">Hybrid</option>
                <option value="remote">Remote</option>
              </select>
            </div>

            <div className="company-form-group">
              <label>Salary</label>

              <input
                name="salary"
                className="company-input"
                value={form.salary}
                onChange={(e) => updateFormField('salary', e.target.value)}
                placeholder="e.g. 30,000 DA / Negotiable"
              />
            </div>

            <div className="company-form-group">
              <label>
                Tech stack <span className="company-required">*</span>
              </label>

              <input
                name="tech"
                className={`company-input ${formErrors.tech ? 'company-input-error' : ''}`}
                value={form.tech}
                onChange={(e) => updateFormField('tech', e.target.value)}
                placeholder="e.g. React, Laravel, MySQL"
              />

              {formErrors.tech ? (
                <span className="company-field-error">{formErrors.tech}</span>
              ) : null}
            </div>

            <div className="company-form-group">
              <label>
                Deadline <span className="company-required">*</span>
              </label>

              <input
                name="deadline"
                className={`company-input ${formErrors.deadline ? 'company-input-error' : ''}`}
                type="date"
                value={form.deadline}
                onChange={(e) => updateFormField('deadline', e.target.value)}
              />

              {formErrors.deadline ? (
                <span className="company-field-error">{formErrors.deadline}</span>
              ) : null}
            </div>

            <div className="company-form-group">
              <label>Company Website</label>

              <input
                name="website"
                className="company-input"
                value={form.website}
                onChange={(e) => updateFormField('website', e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div className="company-form-group" style={{ gridColumn: '1 / -1' }}>
              <label>
                Description <span className="company-required">*</span>
              </label>

              <textarea
                name="description"
                className={`company-textarea ${formErrors.description ? 'company-input-error' : ''}`}
                value={form.description}
                onChange={(e) => updateFormField('description', e.target.value)}
                rows={5}
                placeholder="Describe the internship mission and requirements..."
              />

              {formErrors.description ? (
                <span className="company-field-error">{formErrors.description}</span>
              ) : null}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
            <button
              type="button"
              className="company-btn"
              onClick={submitOffer}
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : editingId
                  ? 'Save Changes'
                  : 'Create Offer'}
            </button>
          </div>
        </div>

        <section className="company-card" style={{ marginBottom: 20 }}>
          <div className="company-filter-row">
            <input
              className="company-search-inline"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, description..."
            />

            <button
              type="button"
              className="company-btn-light"
              onClick={() => setShowFilters(!showFilters)}
            >
              {showFilters ? 'Hide Filters' : 'Open Filters'}{' '}
              {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>
          </div>

          {showFilters && (
            <div
              className="company-filters-expanded"
              style={{
                marginTop: 20,
                borderTop: '1px solid rgba(46,90,71,0.1)',
                paddingTop: 20
              }}
            >
              <div className="company-form-grid">
                <div className="company-form-group">
                  <label>Location</label>

                  <select
                    className="company-input"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                  >
                    <option value={ALL}>All Wilayas</option>
                    {ALGERIA_WILAYAS.map((w) => (
                      <option key={w.code} value={w.name}>
                        {w.code} - {w.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="company-form-group">
                  <label>Status</label>

                  <select
                    className="company-input"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value={ALL}>All Status</option>
                    <option value="open">Open</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <div className="company-form-group">
                  <label>Internship Type</label>

                  <select
                    className="company-input"
                    value={internshipTypeFilter}
                    onChange={(e) => setInternshipTypeFilter(e.target.value)}
                  >
                    <option value={ALL}>All Types</option>
                    <option value="PFE">PFE</option>
                    <option value="Summer Internship">Summer Internship</option>
                    <option value="Observation Internship">Observation Internship</option>
                  </select>
                </div>

                <div className="company-form-group">
                  <label>Work Mode</label>

                  <select
                    className="company-input"
                    value={workModeFilter}
                    onChange={(e) => setWorkModeFilter(e.target.value)}
                  >
                    <option value={ALL}>All Modes</option>
                    <option value="on-site">On-site</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="remote">Remote</option>
                  </select>
                </div>

                <div className="company-form-group">
                  <label>Tech Stack</label>

                  <input
                    className="company-input"
                    value={techFilter}
                    onChange={(e) => setTechFilter(e.target.value)}
                    placeholder="Filter by tech..."
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
                <button
                  type="button"
                  className="company-btn-light"
                  onClick={resetFilters}
                >
                  Reset All
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="company-list">
          {filtered.length ? (
            filtered.map((offer) => {
              const techStack = parseTechStack(offer.tech);

              return (
                <div className="company-row-card" key={offer.id}>
                  <div className="company-row-left">
                    <div className="company-row-title">
                      <h3>{offer.title}</h3>
                      <StatusBadge status={offer.status} />
                    </div>

                    <div className="company-meta" style={{ marginBottom: 12 }}>
                      <span>📍 {offer.wilaya}</span>
                      <span>📞 {offer.phone || 'No phone'}</span>
                      <span>🎓 {offer.internship_type}</span>
                      <span>💼 {offer.work_mode}</span>
                      <span>💰 {offer.salary || 'Unspecified'}</span>
                    </div>

                    <div
                      className="company-grid-3"
                      style={{
                        gap: 12,
                        marginBottom: 12,
                        background: 'rgba(46,90,71,0.03)',
                        padding: 12,
                        borderRadius: 12
                      }}
                    >
                      <div>
                        <strong>Applications:</strong> {offer.applications_count || 0}
                      </div>

                      <div>
                        <strong>Accepted:</strong> {offer.accepted_count || 0}
                      </div>

                      <div>
                        <strong>Deadline:</strong> {formatDeadline(offer.deadline)}
                      </div>
                    </div>

                    <p style={{ color: '#73808c', fontSize: 15, margin: '0 0 12px' }}>
                      {offer.description}
                    </p>

                    {techStack.length > 0 && (
                      <div className="company-tags">
                        {techStack.map((tech, index) => (
                          <span key={`${tech}-${index}`}>{tech}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="company-actions">
                    <button
                      type="button"
                      className="company-btn-light"
                      onClick={() => setSelectedStatsOffer(offer)}
                    >
                      View
                    </button>

                    <button
                      type="button"
                      className="company-btn-light"
                      onClick={() => loadOffer(offer)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="company-btn-danger"
                      onClick={() => handleRemove(offer.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <EmptyState
              title="No offers found"
              description="Try creating one or resetting filters."
            />
          )}
        </div>

        {selectedStatsOffer && (
          <div
            className="company-modal-overlay"
            onClick={() => setSelectedStatsOffer(null)}
          >
            <div
              className="company-modal-box"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: 26,
                  borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
                  paddingBottom: 20
                }}
              >
                <div>
                  <p className="company-modal-label">OFFER STATISTICS</p>

                  <h1
                    className="company-modal-title"
                    style={{ fontSize: 32, fontWeight: 800 }}
                  >
                    {selectedStatsOffer.title}
                  </h1>

                  <p className="company-modal-subtitle" style={{ fontSize: 18 }}>
                    📍 {selectedStatsOffer.wilaya}
                  </p>
                </div>

                <button
                  type="button"
                  className="company-btn-light"
                  onClick={() => setSelectedStatsOffer(null)}
                  style={{ fontWeight: 800 }}
                >
                  CLOSE
                </button>
              </div>

              <div className="company-modal-stats-grid">
                <div className="company-modal-stat-card">
                  <h4>Applications</h4>
                  <p>{selectedStatsOffer.applications_count || 0}</p>
                </div>

                <div className="company-modal-stat-card">
                  <h4>Accepted Students</h4>
                  <p>{selectedStatsOffer.accepted_count || 0}</p>
                </div>

                <div className="company-modal-stat-card">
                  <h4>Status</h4>
                  <span>{selectedStatsOffer.status?.toUpperCase()}</span>
                </div>

                <div className="company-modal-stat-card">
                  <h4>Internship Type</h4>
                  <span>{selectedStatsOffer.internship_type}</span>
                </div>

                <div className="company-modal-stat-card">
                  <h4>Work Mode</h4>
                  <span>{selectedStatsOffer.work_mode}</span>
                </div>

                <div className="company-modal-stat-card">
                  <h4>Salary</h4>
                  <span>{selectedStatsOffer.salary || 'Unspecified'}</span>
                </div>

                <div className="company-modal-stat-card">
                  <h4>Deadline</h4>
                  <span>{formatDeadline(selectedStatsOffer.deadline)}</span>
                </div>

                <div className="company-modal-stat-card">
                  <h4>Company Number</h4>
                  <span>{selectedStatsOffer.phone || 'N/A'}</span>
                </div>

                <div className="company-modal-stat-card">
                  <h4>Website</h4>
                  <span>{selectedStatsOffer.website || 'N/A'}</span>
                </div>
              </div>

              <div className="company-modal-section">
                <h3 style={{ fontSize: 24, fontWeight: 800 }}>Description</h3>

                <p
                  style={{
                    fontSize: 16,
                    lineHeight: 1.6,
                    whiteSpace: 'pre-wrap'
                  }}
                >
                  {selectedStatsOffer.description}
                </p>
              </div>

              <div className="company-modal-section">
                <h3 style={{ fontSize: 24, fontWeight: 800 }}>Tech Stack</h3>

                <div className="company-tags" style={{ marginTop: 12 }}>
                  {parseTechStack(selectedStatsOffer.tech).map((tech, index) => (
                    <span
                      key={`${tech}-${index}`}
                      style={{ padding: '8px 16px', fontSize: 14 }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
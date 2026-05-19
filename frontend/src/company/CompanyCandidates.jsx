import React, { useEffect, useMemo, useRef, useState } from 'react';
import CompanySidebar from './CompanySidebar';
import CompanyTopbar from './CompanyTopbar';
import { useCompany } from '../context/CompanyContext';
import { getCandidates, updateCandidateStatus, updateCandidateInterview } from '../api/company';
import './company.css';
import '../Student/ProfilePreview.css'; // Reuse CV styling
import EmptyState from '../shared/EmptyState';
import StatusBadge from '../shared/StatusBadge';
import LoadingBlock from '../shared/LoadingBlock';
import StudentCvPreview from '../shared/StudentCvPreview';
import { 
  User, 
  MapPin, 
  GraduationCap, 
  Mail, 
  Phone, 
  Briefcase, 
  Calendar, 
  Clock, 
  Link as LinkIcon, 
  Video, 
  Building,
  CheckCircle,
  XCircle,
  MoreVertical,
  ChevronRight,
  Eye,
  FileText,
  Printer,
  X
} from 'lucide-react';

const emptyInterviewForm = {
  type: 'online',
  date: '',
  time: '',
  link: '',
  location: '',
  message: ''
};

// Data normalization helpers
const getList = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === 'string' && value.trim()) {
    return value.split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
  }
  return [];
};

const formatDate = (date) => {
  if (!date) return 'Not specified';
  try {
    return new Date(date).toLocaleDateString();
  } catch {
    return date;
  }
};

const CANDIDATE_FILTERS = ['all', 'accepted', 'rejected', 'pending', 'interview'];

const normalizeCandidateStatus = (status) => {
  const value = String(status || 'pending').toLowerCase();

  // Old/backend statuses that should behave like Accepted in Company Candidates.
  if (
    value === 'accepted' ||
    value === 'completed' ||
    value === 'company_signed' ||
    value === 'admin_validated' ||
    value === 'validated' ||
    value === 'approved' ||
    value === 'student_signed' ||
    value === 'company_accepted'
  ) {
    return 'accepted';
  }

  if (
    value === 'interview' ||
    value === 'interview_scheduled' ||
    value === 'interviewed'
  ) {
    return 'interview';
  }

  if (value === 'rejected' || value === 'company_rejected' || value === 'admin_rejected') {
    return 'rejected';
  }

  if (value === 'pending') return 'pending';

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

const getFilterLabel = (filter) => {
  if (filter === 'all') return 'All';
  if (filter === 'accepted') return 'Accepted';
  if (filter === 'rejected') return 'Rejected';
  if (filter === 'pending') return 'Pending';
  if (filter === 'interview') return 'Interview';

  return filter;
};

export default function CompanyCandidates() {
  const { refreshStats } = useCompany();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [openDecisionId, setOpenDecisionId] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [interviewCandidate, setInterviewCandidate] = useState(null);
  const [interviewForm, setInterviewForm] = useState(emptyInterviewForm);
  const [showCVPreview, setShowCVPreview] = useState(false);
  // Snapshot of the candidate whose CV is being previewed.
  // Kept separate so selectedCandidate can be cleared (unmounting the Candidate Details
  // modal) without losing the data needed to render the CV Preview.
  const [cvPreviewCandidate, setCvPreviewCandidate] = useState(null);

  const menuRef = useRef(null);
  const filters = CANDIDATE_FILTERS;

  const fetchCandidatesData = async () => {
    try {
      const data = await getCandidates();
      setApplications(data);
    } catch (error) {
      console.error("Failed to fetch candidates", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidatesData();
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenDecisionId(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // PRINT LOGIC FOR CANDIDATE CV
  const handlePrintCV = () => {
    document.body.classList.add('print-candidate-cv');
    // Small timeout to allow the class to be applied before the print dialog opens
    setTimeout(() => {
      window.print();
    }, 100);
  };

  useEffect(() => {
    const handleAfterPrint = () => {
      document.body.classList.remove('print-candidate-cv');
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  const filtered = useMemo(() => {
    return applications.filter((app) => {
      const student = app.student || {};
      const offer = app.offer || {};
      const normalizedStatus = normalizeCandidateStatus(app.status);
      const matchFilter = filter === 'all' ? true : normalizedStatus === filter;
      const q = search.toLowerCase().trim();

      if (!matchFilter) return false;
      if (!q) return true;

      const haystack = [
        student.full_name || '',
        student.wilaya || '',
        student.speciality || '',
        student.university || '',
        student.phone || '',
        student.user?.email || '',
        offer.title || '',
        normalizedStatus,
        getCandidateStatusLabel(app.status)
      ].join(' ').toLowerCase();

      return haystack.includes(q);
    });
  }, [applications, search, filter]);

  async function handleDecision(applicationId, status) {
    if (status === 'accepted') {
      const ok = window.confirm('Are you sure you want to accept this student?');
      if (!ok) return;
    }

    if (status === 'rejected') {
      const ok = window.confirm('Are you sure you want to reject this student?');
      if (!ok) return;
    }

    try {
      await updateCandidateStatus(applicationId, status);
      setOpenDecisionId(null);
      fetchCandidatesData();
      refreshStats();
    } catch (error) {
      console.error("Failed to update status", error);
    }
  }

  function openInterviewModal(app) {
    setInterviewCandidate(app);
    setOpenDecisionId(null);
    setInterviewForm({
      type: app.interview_type || 'online',
      date: app.interview_date || '',
      time: app.interview_time || '',
      link: app.interview_link || '',
      location: app.interview_location || '',
      message: app.interview_message || ''
    });
  }

  function closeInterviewModal() {
    setInterviewCandidate(null);
    setInterviewForm(emptyInterviewForm);
  }

  async function handleSendInterview(event) {
    event.preventDefault();
    if (!interviewCandidate) return;

    try {
      await updateCandidateInterview(interviewCandidate.id, interviewForm);
      closeInterviewModal();
      fetchCandidatesData();
      refreshStats();
    } catch (error) {
      console.error("Failed to schedule interview", error);
    }
  }

  if (loading) {
    return (
      <div className="company-page">
        <CompanySidebar />
        <main className="company-main">
          <CompanyTopbar />
          <LoadingBlock label="Loading candidates..." />
        </main>
      </div>
    );
  }

  return (
    <div className="company-page">
      <CompanySidebar />

      <main className="company-main">
        <CompanyTopbar />

        <div className="company-candidates-page">
          <div className="company-top-header">
            <div>
              <h1 className="company-section-title">Company Candidates</h1>
              <p className="company-section-subtitle">Manage applications and recruitment pipeline</p>
            </div>
          </div>

          <div className="company-filter-row" style={{ marginBottom: 24 }}>
            <div className="company-search-wrap">
              <input 
                className="company-search-inline" 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                placeholder="Search candidates..." 
              />
            </div>
            
            <div className="company-filters">
              {filters.map((item) => (
                <button 
                  key={item} 
                  type="button" 
                  className={`company-filter-btn ${filter === item ? 'active' : ''}`} 
                  onClick={() => setFilter(item)}
                >
                  {getFilterLabel(item)}
                </button>
              ))}
            </div>
          </div>

          <div className="company-list">
            {filtered.length ? (
              filtered.map((app) => (
                <div className="company-row-card" key={app.id}>
                  <div className="company-row-left">
                    <div className="company-row-title">
                      <h3>{app.student?.full_name}</h3>
                      <StatusBadge status={normalizeCandidateStatus(app.status)} />
                    </div>
                    <div className="company-meta">
                      <span><MapPin size={14} /> {app.student?.wilaya}</span>
                      <span><GraduationCap size={14} /> {app.student?.speciality} ({app.student?.university})</span>
                      <span><Briefcase size={14} /> Offer: <strong>{app.offer?.title}</strong></span>
                      <span><Calendar size={14} /> {new Date(app.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="company-actions-wrap" style={{ display: 'flex', gap: 12, position: 'relative' }}>
                    <button className="company-btn-light" onClick={() => setSelectedCandidate(app)}>
                      <Eye size={16} /> View Profile
                    </button>
                    
                    {!(normalizeCandidateStatus(app.status) === 'accepted' || normalizeCandidateStatus(app.status) === 'rejected') && (
                      <div style={{ position: 'relative' }}>
                        <button 
                          className="company-btn-light company-decision-toggle" 
                          onClick={() => setOpenDecisionId(openDecisionId === app.id ? null : app.id)}
                        >
                          DECISION ▾
                        </button>

                        {openDecisionId === app.id && (
                          <div className="company-decision-menu" ref={menuRef}>
                            <div className="company-decision-menu-header">
                              <span className="company-decision-menu-label">Select Action</span>
                            </div>
                            <button className="company-decision-item" onClick={() => handleDecision(app.id, 'accepted')}>
                              <CheckCircle size={16} color="#10b981" /> Accept
                            </button>
                            <button className="company-decision-item" onClick={() => openInterviewModal(app)}>
                              <Clock size={16} color="#3b82f6" /> Interview
                            </button>
                            <button className="company-decision-item" onClick={() => handleDecision(app.id, 'rejected')}>
                              <XCircle size={16} color="#ef4444" /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="No candidates found" description="Try another filter or search term." />
            )}
          </div>
        </div>

        {/* CANDIDATE DETAILS MODAL */}
        {selectedCandidate && (
          <div className="company-modal-overlay" onClick={() => setSelectedCandidate(null)}>
            <div className="company-modal-box dark-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 750, padding: 0, overflow: 'hidden' }}>
               <div className="company-modal-header-dark">
                  <div>
                    <span className="company-modal-tag">CANDIDATE DETAILS</span>
                    <h2 className="company-modal-title">{selectedCandidate.student?.full_name}</h2>
                    <div style={{ marginTop: 8 }}>
                       <StatusBadge status={normalizeCandidateStatus(selectedCandidate.status)} />
                    </div>
                  </div>
                  <button className="company-modal-close-btn" onClick={() => setSelectedCandidate(null)}><X size={20} /></button>
               </div>
               
               <div className="company-modal-body-scrollable">
                  <div className="candidate-info-grid">
                    <div className="candidate-info-card">
                      <MapPin size={18} />
                      <div>
                        <label>City</label>
                        <p>{selectedCandidate.student?.wilaya}</p>
                      </div>
                    </div>
                    <div className="candidate-info-card">
                      <GraduationCap size={18} />
                      <div>
                        <label>Level</label>
                        <p>{selectedCandidate.student?.level || 'Master 2'}</p>
                      </div>
                    </div>
                    <div className="candidate-info-card">
                      <Briefcase size={18} />
                      <div>
                        <label>Track</label>
                        <p>{selectedCandidate.student?.speciality}</p>
                      </div>
                    </div>
                    <div className="candidate-info-card">
                      <Mail size={18} />
                      <div>
                        <label>Email</label>
                        <p>{selectedCandidate.student?.user?.email}</p>
                      </div>
                    </div>
                  </div>

                  <div className="candidate-details-section">
                    <h3>Skills</h3>
                    <div className="company-tags">
                      {getList(selectedCandidate.student?.skills).length > 0 ? (
                        getList(selectedCandidate.student?.skills).map(skill => <span key={skill}>{skill}</span>)
                      ) : (
                        <p className="company-muted">No skills listed</p>
                      )}
                    </div>
                  </div>

                  <div className="candidate-details-section">
                    <h3>About Student</h3>
                    <p className="candidate-bio">
                      {selectedCandidate.student?.education || 'No description provided.'}
                    </p>
                  </div>

                  {/* STUDENT CV CARD */}
                  <div className="candidate-details-section">
                    <div className="candidate-cv-card">
                      <div className="cv-card-left">
                        <FileText size={24} className="cv-icon" />
                        <div>
                          <h3>Student CV</h3>
                          <p>Review the professional curriculum vitae of this candidate.</p>
                        </div>
                      </div>
                      <button className="company-btn" onClick={() => {
                        // Snapshot candidate data for stable rendering inside CV Preview,
                        // but keep selectedCandidate alive so Candidate Details stays open
                        // underneath (the cv-preview-overlay has z-index 20000 and sits on top).
                        setCvPreviewCandidate(selectedCandidate);
                        setShowCVPreview(true);
                      }}>
                        <Eye size={16} /> Preview CV
                      </button>
                    </div>
                  </div>
               </div>
               
               <div className="company-modal-footer">
                  <button className="company-btn-light" onClick={() => setSelectedCandidate(null)}>Close</button>
               </div>
            </div>
          </div>
        )}

        {/* SCHEDULE INTERVIEW MODAL */}
        {interviewCandidate && (
          <div className="company-modal-overlay" onClick={closeInterviewModal}>
             <form className="company-modal-box dark-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSendInterview} style={{ maxWidth: 650, padding: 0 }}>
                <div className="company-modal-header-dark">
                  <div>
                    <span className="company-modal-tag">SCHEDULE INTERVIEW</span>
                    <h2 className="company-modal-title">{interviewCandidate.student?.full_name}</h2>
                    <p className="company-modal-subtitle">Set up a meeting with this candidate</p>
                  </div>
                  <button type="button" className="company-modal-close-btn" onClick={closeInterviewModal}><X size={20} /></button>
                </div>

                <div className="company-modal-body-scrollable">
                  <div className="interview-type-grid">
                    <div 
                      className={`interview-type-card ${interviewForm.type === 'online' ? 'active' : ''}`}
                      onClick={() => setInterviewForm({...interviewForm, type: 'online'})}
                    >
                      <Video size={24} />
                      <div>
                        <strong>Online</strong>
                        <span>Meet / Zoom / Teams link</span>
                      </div>
                    </div>
                    <div 
                      className={`interview-type-card ${interviewForm.type === 'on-site' ? 'active' : ''}`}
                      onClick={() => setInterviewForm({...interviewForm, type: 'on-site'})}
                    >
                      <Building size={24} />
                      <div>
                        <strong>On-site</strong>
                        <span>Company location</span>
                      </div>
                    </div>
                  </div>

                  <div className="company-form-grid" style={{ marginTop: 24 }}>
                    <div className="company-form-group">
                      <label>Date</label>
                      <input 
                        className="company-input" 
                        type="date" 
                        required
                        value={interviewForm.date} 
                        onChange={(e) => setInterviewForm({...interviewForm, date: e.target.value})} 
                      />
                    </div>
                    <div className="company-form-group">
                      <label>Time</label>
                      <input 
                        className="company-input" 
                        type="time" 
                        required
                        value={interviewForm.time} 
                        onChange={(e) => setInterviewForm({...interviewForm, time: e.target.value})} 
                      />
                    </div>
                    <div className="company-form-group" style={{ gridColumn: '1 / -1' }}>
                      <label>{interviewForm.type === 'online' ? 'Meeting Link' : 'Company Location'}</label>
                      <div className="input-with-icon">
                        {interviewForm.type === 'online' ? <LinkIcon size={16} /> : <MapPin size={16} />}
                        <input 
                          className="company-input" 
                          placeholder={interviewForm.type === 'online' ? 'https://meet.google.com/...' : '123 Business St, Setif'}
                          value={interviewForm.type === 'online' ? interviewForm.link : interviewForm.location} 
                          onChange={(e) => setInterviewForm({...interviewForm, [interviewForm.type === 'online' ? 'link' : 'location']: e.target.value})} 
                        />
                      </div>
                    </div>
                    <div className="company-form-group" style={{ gridColumn: '1 / -1' }}>
                      <label>Message to student</label>
                      <textarea 
                        className="company-textarea" 
                        placeholder="Add some details about the interview process..."
                        value={interviewForm.message} 
                        onChange={(e) => setInterviewForm({...interviewForm, message: e.target.value})} 
                        rows={4} 
                      />
                    </div>
                  </div>
                </div>

                <div className="company-modal-footer">
                  <button type="button" className="company-btn-light" onClick={closeInterviewModal}>CANCEL</button>
                  <button type="submit" className="company-btn">SEND INTERVIEW INVITATION</button>
                </div>
             </form>
          </div>
        )}

        {/* CV PREVIEW MODAL — fully standalone, no stacking-context parent */}
        {showCVPreview && cvPreviewCandidate && (
          <div className="company-modal-overlay cv-preview-overlay" onClick={() => { setShowCVPreview(false); setCvPreviewCandidate(null); }}>
            <div className="cv-preview-modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="cv-preview-modal-toolbar no-print">
                <div className="toolbar-left">
                  <FileText size={20} />
                  <span>Student CV Preview</span>
                </div>
                <div className="toolbar-actions">
                  <button className="toolbar-btn" onClick={handlePrintCV}>
                    <Printer size={18} /> Print / Save as PDF
                  </button>
                  <button className="toolbar-btn close" onClick={() => { setShowCVPreview(false); setCvPreviewCandidate(null); }} title="Close CV Preview">
                    <X size={20} /> Close
                  </button>
                </div>
              </div>
              <div className="cv-preview-modal-content">
                <div id="candidateCvPrintArea">
                  <StudentCvPreview profile={cvPreviewCandidate.student} />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <style>{`
        /* ── Candidate Details overlay ── */
        .company-modal-overlay {
          z-index: 9999;
        }

        /* ── CV Preview must sit above everything ── */
        .cv-preview-overlay {
          z-index: 20000 !important;
          background: rgba(0, 0, 0, 0.88) !important;
          backdrop-filter: blur(14px) !important;
        }

        .dark-modal {
          background: #0f172a !important;
          color: #f1f5f9 !important;
          border: 1px solid #1e293b !important;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5) !important;
        }

        .company-modal-header-dark {
          background: #1e293b;
          padding: 24px 32px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 1px solid #334155;
        }

        .company-modal-tag {
          color: #10b981;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 4px;
          display: block;
        }

        .company-modal-title {
          font-size: 24px;
          font-weight: 700;
          margin: 0;
          color: #f8fafc;
        }

        .company-modal-subtitle {
          color: #94a3b8;
          font-size: 14px;
          margin: 4px 0 0;
        }

        .company-modal-close-btn {
          background: rgba(255, 255, 255, 0.05);
          border: none;
          color: #94a3b8;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: grid;
          place-items: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .company-modal-close-btn:hover {
          background: rgba(239, 68, 68, 0.15);
          color: #ef4444;
        }

        .company-modal-body-scrollable {
          padding: 32px;
          max-height: 60vh;
          overflow-y: auto;
        }

        .company-modal-footer {
          padding: 20px 32px;
          background: #1e293b;
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          border-top: 1px solid #334155;
        }

        /* INFO CARDS */
        .candidate-info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-bottom: 32px;
        }

        .candidate-info-card {
          background: #1e293b;
          border: 1px solid #334155;
          border-radius: 16px;
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .candidate-info-card svg {
          color: #10b981;
          opacity: 0.8;
        }

        .candidate-info-card label {
          display: block;
          color: #64748b;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 2px;
        }

        .candidate-info-card p {
          margin: 0;
          color: #f1f5f9;
          font-weight: 600;
          font-size: 14px;
        }

        .candidate-details-section {
          margin-bottom: 32px;
        }

        .candidate-details-section h3 {
          font-size: 14px;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin: 0 0 16px;
          border-bottom: 1px solid #334155;
          padding-bottom: 8px;
        }

        .candidate-bio {
          color: #cbd5e1;
          line-height: 1.6;
          font-size: 15px;
        }

        /* CV CARD */
        .candidate-cv-card {
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          border: 1px solid #334155;
          border-radius: 20px;
          padding: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        }

        .cv-card-left {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .cv-icon {
          color: #10b981;
          background: rgba(16, 185, 129, 0.1);
          padding: 12px;
          border-radius: 12px;
          width: 52px;
          height: 52px;
        }

        .cv-card-left h3 {
          margin: 0;
          color: #f1f5f9;
          font-size: 18px;
          border: none;
          padding: 0;
        }

        .cv-card-left p {
          margin: 4px 0 0;
          color: #94a3b8;
          font-size: 13px;
        }

        /* INTERVIEW FORM */
        .interview-type-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .interview-type-card {
          background: #1e293b;
          border: 2px solid #334155;
          border-radius: 16px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .interview-type-card:hover {
          border-color: #475569;
          background: #232d3f;
        }

        .interview-type-card.active {
          border-color: #10b981;
          background: rgba(16, 185, 129, 0.05);
        }

        .interview-type-card svg {
          color: #94a3b8;
        }

        .interview-type-card.active svg {
          color: #10b981;
        }

        .interview-type-card div strong {
          display: block;
          color: #f1f5f9;
          font-size: 16px;
        }

        .interview-type-card div span {
          color: #64748b;
          font-size: 12px;
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-with-icon svg {
          position: absolute;
          left: 16px;
          color: #64748b;
        }

        .input-with-icon .company-input {
          padding-left: 44px;
        }

        /* CV PREVIEW MODAL SPECIFIC */
        .cv-preview-modal-box {
          width: 90vw;
          max-width: 1000px;
          height: 90vh;
          background: #1e293b;
          border-radius: 24px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 50px 100px -20px rgba(0, 0, 0, 0.5);
        }

        .cv-preview-modal-toolbar {
          background: #0f172a;
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #334155;
          color: #f1f5f9;
        }

        .toolbar-left {
          display: flex;
          align-items: center;
          gap: 12px;
          font-weight: 700;
        }

        .toolbar-actions {
          display: flex;
          gap: 12px;
        }

        .toolbar-btn {
          background: rgba(255, 255, 255, 0.1);
          border: none;
          color: #f1f5f9;
          padding: 8px 16px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .toolbar-btn:hover {
          background: rgba(255, 255, 255, 0.15);
        }

        .toolbar-btn.close:hover {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        .cv-preview-modal-content {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 32px 16px;
          background: #0f172a;
        }

        .candidate-cv-print-area {
          width: 210mm;
          max-width: 100%;
          margin: 0 auto;
          background: #ffffff !important;
          color: #111827 !important;
          box-sizing: border-box;
        }

        @media print {
          body.print-candidate-cv {
            background: #ffffff !important;
          }

          body.print-candidate-cv .no-print,
          body.print-candidate-cv button,
          body.print-candidate-cv .company-sidebar,
          body.print-candidate-cv .company-topbar,
          body.print-candidate-cv .company-candidates-page,
          body.print-candidate-cv .company-modal-overlay:not(.cv-preview-overlay) {
            display: none !important;
          }

          body.print-candidate-cv #candidateCvPrintArea {
            display: block !important;
            width: 190mm !important;
            max-width: 190mm !important;
            min-height: auto !important;
            margin: 0 auto !important;
            padding: 12mm !important;
            background: #ffffff !important;
            color: #111827 !important;
            font-family: Arial, Helvetica, sans-serif !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            overflow: visible !important;
          }

          body.print-candidate-cv #candidateCvPrintArea * {
            color: #111827 !important;
            box-shadow: none !important;
            text-shadow: none !important;
          }

          body.print-candidate-cv #candidateCvPrintArea h1,
          body.print-candidate-cv #candidateCvPrintArea h2,
          body.print-candidate-cv #candidateCvPrintArea h3 {
            color: #0f172a !important;
            font-weight: 800 !important;
            margin-top: 0 !important;
          }

          body.print-candidate-cv #candidateCvPrintArea h1 {
            font-size: 26px !important;
            margin: 0 0 6px !important;
          }

          body.print-candidate-cv #candidateCvPrintArea h2 {
            font-size: 17px !important;
            margin: 16px 0 10px !important;
            padding-bottom: 6px !important;
            border-bottom: 2px solid #0f172a !important;
          }

          body.print-candidate-cv #candidateCvPrintArea h3 {
            font-size: 15px !important;
            margin-bottom: 6px !important;
          }

          body.print-candidate-cv #candidateCvPrintArea p,
          body.print-candidate-cv #candidateCvPrintArea span,
          body.print-candidate-cv #candidateCvPrintArea li {
            font-size: 13px !important;
            line-height: 1.5 !important;
          }

          body.print-candidate-cv #candidateCvPrintArea .cv-modern-header {
            padding-bottom: 14px !important;
            margin-bottom: 16px !important;
            border-bottom: 3px solid #0f172a !important;
          }

          body.print-candidate-cv #candidateCvPrintArea .cv-modern-section {
            margin-bottom: 14px !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          body.print-candidate-cv #candidateCvPrintArea .cv-modern-experience,
          body.print-candidate-cv #candidateCvPrintArea .cv-education-item {
            background: #f8fafc !important;
            border: 1px solid #cbd5e1 !important;
            border-radius: 8px !important;
            padding: 10px 12px !important;
            margin-bottom: 8px !important;
          }

          body.print-candidate-cv #candidateCvPrintArea .cv-modern-skills-grid {
            display: flex !important;
            flex-wrap: wrap !important;
            gap: 6px !important;
            margin-top: 8px !important;
          }

          body.print-candidate-cv #candidateCvPrintArea .cv-modern-skill {
            display: inline-flex !important;
            align-items: center !important;
            padding: 5px 9px !important;
            border-radius: 999px !important;
            background: #e0f2fe !important;
            color: #075985 !important;
            border: 1px solid #bae6fd !important;
            font-size: 12px !important;
            font-weight: 700 !important;
            margin: 0 !important;
          }
          body.print-candidate-cv #candidateCvPrintArea .cv-modern-skill span {
            display: none !important;
          }
          body.print-candidate-cv #candidateCvPrintArea .cv-modern-skill p {
            color: #075985 !important;
            margin: 0 !important;
            font-size: 12px !important;
            font-weight: 700 !important;
          }

          body.print-candidate-cv #candidateCvPrintArea a {
            color: #1d4ed8 !important;
            text-decoration: underline !important;
          }

          body.print-candidate-cv .company-modal-overlay,
          body.print-candidate-cv .cv-preview-overlay,
          body.print-candidate-cv .cv-preview-modal-box,
          body.print-candidate-cv .cv-preview-modal-content,
          body.print-candidate-cv .company-page,
          body.print-candidate-cv .company-main {
            background: #ffffff !important;
            box-shadow: none !important;
            overflow: visible !important;
            display: block !important;
            height: auto !important;
          }

          @page {
            size: A4;
            margin: 10mm;
          }
        }

        /* Decision Menu Dropdown */
        .company-decision-menu {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          width: 220px;
          background: #1e293b;
          border: 1px solid #334155;
          border-radius: 16px;
          box-shadow: 0 20px 50px rgba(0,0,0,0.3);
          z-index: 1000;
          overflow: hidden;
          animation: menuFadeIn 0.2s ease-out;
        }

        @keyframes menuFadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .company-decision-menu-header {
          padding: 12px 16px;
          background: #111827;
          border-bottom: 1px solid #334155;
        }

        .company-decision-menu-label {
          color: #64748b;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        .company-decision-item {
          width: 100%;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          background: none;
          border: none;
          color: #cbd5e1;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          text-align: left;
          transition: all 0.2s;
        }

        .company-decision-item:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #ffffff;
        }
      `}</style>
    </div>
  );
}
import React, { useEffect, useMemo, useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminTopbar from './AdminTopbar';
import { useAdmin } from '../context/AdminContext';
import { sendMessage as apiSendAdminMessage } from '../api/admin';
import StudentCvPreview from '../shared/StudentCvPreview';
import '../shared/admin.css';
import StatusBadge from '../shared/StatusBadge';
import EmptyState from '../shared/EmptyState';

const ALL = 'all';

const ALGERIA_WILAYAS = [
  { code: '01', name: 'Adrar' },
  { code: '02', name: 'Chlef' },
  { code: '03', name: 'Laghouat' },
  { code: '04', name: 'Oum El Bouaghi' },
  { code: '05', name: 'Batna' },
  { code: '06', name: 'Béjaïa' },
  { code: '07', name: 'Biskra' },
  { code: '08', name: 'Béchar' },
  { code: '09', name: 'Blida' },
  { code: '10', name: 'Bouira' },
  { code: '11', name: 'Tamanrasset' },
  { code: '12', name: 'Tébessa' },
  { code: '13', name: 'Tlemcen' },
  { code: '14', name: 'Tiaret' },
  { code: '15', name: 'Tizi Ouzou' },
  { code: '16', name: 'Algiers' },
  { code: '17', name: 'Djelfa' },
  { code: '18', name: 'Jijel' },
  { code: '19', name: 'Sétif' },
  { code: '20', name: 'Saïda' },
  { code: '21', name: 'Skikda' },
  { code: '22', name: 'Sidi Bel Abbès' },
  { code: '23', name: 'Annaba' },
  { code: '24', name: 'Guelma' },
  { code: '25', name: 'Constantine' },
  { code: '26', name: 'Médéa' },
  { code: '27', name: 'Mostaganem' },
  { code: '28', name: "M'Sila" },
  { code: '29', name: 'Mascara' },
  { code: '30', name: 'Ouargla' },
  { code: '31', name: 'Oran' },
  { code: '32', name: 'El Bayadh' },
  { code: '33', name: 'Illizi' },
  { code: '34', name: 'Bordj Bou Arréridj' },
  { code: '35', name: 'Boumerdès' },
  { code: '36', name: 'El Tarf' },
  { code: '37', name: 'Tindouf' },
  { code: '38', name: 'Tissemsilt' },
  { code: '39', name: 'El Oued' },
  { code: '40', name: 'Khenchela' },
  { code: '41', name: 'Souk Ahras' },
  { code: '42', name: 'Tipaza' },
  { code: '43', name: 'Mila' },
  { code: '44', name: 'Aïn Defla' },
  { code: '45', name: 'Naâma' },
  { code: '46', name: 'Aïn Témouchent' },
  { code: '47', name: 'Ghardaïa' },
  { code: '48', name: 'Relizane' },
  { code: '49', name: 'Timimoun' },
  { code: '50', name: 'Bordj Badji Mokhtar' },
  { code: '51', name: 'Ouled Djellal' },
  { code: '52', name: 'Béni Abbès' },
  { code: '53', name: 'In Salah' },
  { code: '54', name: 'In Guezzam' },
  { code: '55', name: 'Touggourt' },
  { code: '56', name: 'Djanet' },
  { code: '57', name: 'El Meghaier' },
  { code: '58', name: 'El Meniaa' }
];

const formatWilaya = (wilaya) => `${wilaya.code} - ${wilaya.name}`;

const normalizeWilayaValue = (city) => {
  const value = String(city || '').trim();

  if (!value) return '';

  const exactMatch = ALGERIA_WILAYAS.find(
    (wilaya) => formatWilaya(wilaya) === value
  );
  if (exactMatch) return formatWilaya(exactMatch);

  const nameMatch = ALGERIA_WILAYAS.find(
    (wilaya) => wilaya.name.toLowerCase() === value.toLowerCase()
  );
  if (nameMatch) return formatWilaya(nameMatch);

  const codeMatch = ALGERIA_WILAYAS.find((wilaya) => wilaya.code === value);
  if (codeMatch) return formatWilaya(codeMatch);

  return value;
};

function getStudentInitials(name = '') {
  return (
    name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ST'
  );
}

const toArray = (value) => {
  if (Array.isArray(value)) return value;

  if (typeof value === 'string') {
    const trimmed = value.trim();

    if (!trimmed) return [];

    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed;
      } catch (error) {
        // Fallback to split below
      }
    }

    return trimmed
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const PLACED_STATUSES = new Set([
  'accepted',
  'company_accepted',
  'admin_validated',
  'company_signed',
  'student_signed',
  'completed'
]);

function getProfilePercent(student) {
  let score = 30;

  if (student.name) score += 15;
  if (student.email) score += 15;
  if (student.city) score += 10;
  if (student.track) score += 10;
  if (student.level) score += 10;
  if (student.skills?.length) score += 10;

  return Math.min(score, 100);
}

function buildPlacementsByStudentId(validations = []) {
  const map = new Map();

  validations.forEach((agreement) => {
    const application = agreement.application || {};
    const student = application.student || {};
    const offer = application.offer || {};
    const company = offer.company || {};
    const status = String(application.status || '').toLowerCase();

    if (!student.id) return;
    if (!PLACED_STATUSES.has(status)) return;

    const entry = {
      agreementId: agreement.id,
      applicationId: agreement.application_id || application.id,
      offerTitle: offer.title || 'Internship',
      companyName: company.name || 'Company',
      status,
      acceptedAt: application.decision_date || application.updated_at || agreement.updated_at || null,
      validationStatus: agreement.validation_status || null,
      issueDate: agreement.issue_date || null
    };

    const list = map.get(student.id) || [];
    list.push(entry);
    map.set(student.id, list);
  });

  // Sort newest first
  for (const [key, list] of map.entries()) {
    list.sort((a, b) => new Date(b.acceptedAt || 0).getTime() - new Date(a.acceptedAt || 0).getTime());
    map.set(key, list);
  }

  return map;
}

export default function AdminStudents() {
  const { data, refreshData } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [levelFilter, setLevelFilter] = useState(ALL);
  const [trackFilter, setTrackFilter] = useState(ALL);
  const [wilayaFilter, setWilayaFilter] = useState(ALL);
  const [sortBy, setSortBy] = useState('newest');

  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [placementsStudentId, setPlacementsStudentId] = useState(null);
  const [messageStudent, setMessageStudent] = useState(null);
  const [messageText, setMessageText] = useState('');

  const validations = Array.isArray(data.validations) ? data.validations : [];
  const placementsByStudentId = useMemo(() => buildPlacementsByStudentId(validations), [validations]);

  const students = useMemo(() => {
    if (!Array.isArray(data.students)) return [];
    return data.students.map((s) => ({
      id: s.id,
      name: s.full_name || 'Unknown',
      email: s.user?.email || 'No email',
      city: s.wilaya || 'Unknown',
      level: s.level || 'Not specified',
      track: s.speciality || s.field_of_study || 'Unknown',
      skills: toArray(s.skills),
      status: (placementsByStudentId.get(s.id)?.length || 0) > 0 ? 'placed' : 'unplaced',
      avatar: s.photo || null,
    }));
  }, [data.students, placementsByStudentId]);

  const levels = [...new Set(students.map((student) => student.level).filter(Boolean))];
  const tracks = [...new Set(students.map((student) => student.track).filter(Boolean))];

  const filteredStudents = useMemo(() => {
    const q = search.toLowerCase().trim();

    const result = students.filter((student) => {
      const skillsText = Array.isArray(student.skills)
        ? student.skills.join(' ')
        : String(student.skills || '');

      const normalizedCity = normalizeWilayaValue(student.city);
      const currentPlacements = placementsByStudentId.get(student.id) || [];
      const latest = currentPlacements[0] || null;
      const currentInternship = latest
        ? {
            company: latest.companyName,
            offer: latest.offerTitle,
            status: latest.status,
            date: latest.acceptedAt
          }
        : {
            company: 'No internship yet',
            offer: 'This student is looking for opportunities',
            status: 'none',
            date: ''
          };

      const haystack = [
        student.name,
        student.email,
        student.city,
        normalizedCity,
        student.level,
        student.track,
        student.status,
        skillsText,
        currentInternship.company,
        currentInternship.offer,
        currentInternship.status
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch = !q || haystack.includes(q);
      const matchesStatus = statusFilter === ALL || student.status === statusFilter;
      const matchesLevel = levelFilter === ALL || student.level === levelFilter;
      const matchesTrack = trackFilter === ALL || student.track === trackFilter;
      const matchesWilaya = wilayaFilter === ALL || normalizedCity === wilayaFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesLevel &&
        matchesTrack &&
        matchesWilaya
      );
    });

    if (sortBy === 'name') {
      return [...result].sort((a, b) =>
        String(a.name || '').localeCompare(String(b.name || ''))
      );
    }

    if (sortBy === 'profile') {
      return [...result].sort((a, b) => getProfilePercent(b) - getProfilePercent(a));
    }

    return result;
  }, [
    students,
    placementsByStudentId,
    search,
    statusFilter,
    levelFilter,
    trackFilter,
    wilayaFilter,
    sortBy
  ]);

  // When opening a preview, refresh admin data to avoid stale snapshots
  useEffect(() => {
    if (!selectedStudentId) return;
    refreshData();
  }, [selectedStudentId, refreshData]);

  const selectedStudent = useMemo(() => {
    if (!selectedStudentId) return null;
    return (data.students || []).find((s) => s.id === selectedStudentId) || null;
  }, [data.students, selectedStudentId]);

  const closeMessageModal = () => {
    setMessageStudent(null);
    setMessageText('');
  };

  const sendMessage = async () => {
    if (!messageText.trim()) {
      alert('Please write a message first.');
      return;
    }

    try {
      const target = messageStudent;
      if (!target || (!target.user_id && !target.user?.id)) {
        alert('Unable to send message: missing target user.');
        return;
      }

      await apiSendAdminMessage({
        target_user_id: target.user_id || target.user.id,
        title: `Message from administration`,
        message: messageText,
        type: 'admin_message',
      });

      alert(`Message sent to ${target.full_name || target.name || 'student'}`);
      closeMessageModal();
    } catch (e) {
      console.error('Failed to send message', e);
      alert('Failed to send message. Please try again.');
    }
  };

  return (
    <div className="admin-page">
      <AdminSidebar />

      <main className="admin-main">
        <AdminTopbar />

        <div className="admin-students-page">
          <div className="admin-students-head">
            <div>
              <h1 className="admin-section-title">Students</h1>

              <p className="admin-section-subtitle">
                Manage all student profiles and internship progress
              </p>
            </div>
          </div>

          <div className="admin-students-toolbar">
            <div className="admin-students-search">
              <span>🔍</span>

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student by name, skills, track..."
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="admin-students-select"
            >
              <option value={ALL}>All Status</option>
              <option value="placed">Placed</option>
              <option value="unplaced">Unplaced</option>
              <option value="pending">Pending</option>
            </select>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="admin-students-select"
            >
              <option value={ALL}>All Levels</option>

              {levels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>

            <select
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
              className="admin-students-select"
            >
              <option value={ALL}>All Tracks</option>

              {tracks.map((track) => (
                <option key={track} value={track}>
                  {track}
                </option>
              ))}
            </select>

            <select
              value={wilayaFilter}
              onChange={(e) => setWilayaFilter(e.target.value)}
              className="admin-students-select"
            >
              <option value={ALL}>All Wilaya</option>

              {ALGERIA_WILAYAS.map((wilaya) => {
                const label = formatWilaya(wilaya);

                return (
                  <option key={wilaya.code} value={label}>
                    {label}
                  </option>
                );
              })}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="admin-students-select admin-students-sort"
            >
              <option value="newest">Sort by: Newest</option>
              <option value="name">Sort by: Name A-Z</option>
              <option value="profile">Sort by: Profile</option>
            </select>
          </div>

          {filteredStudents.length ? (
            <div className="admin-student-grid">
              {filteredStudents.map((student) => {
                const currentPlacements = placementsByStudentId.get(student.id) || [];
                const latest = currentPlacements[0] || null;
                const internship = latest
                  ? {
                      company: latest.companyName,
                      offer: latest.offerTitle,
                      status: latest.status,
                      date: latest.acceptedAt
                    }
                  : {
                      company: 'No internship yet',
                      offer: 'This student is looking for opportunities',
                      status: 'none',
                      date: ''
                    };
                const placementsCount = (placementsByStudentId.get(student.id) || []).length;
                const percent = getProfilePercent(student);
                const skills = Array.isArray(student.skills) ? student.skills : [];
                const cityLabel = normalizeWilayaValue(student.city);

                return (
                  <div className="admin-student-card" key={student.id}>
                    <div className="admin-student-card-top">
                      <div className="admin-student-avatar">
                        {student.avatar ? (
                          <img src={student.avatar} alt={student.name} />
                        ) : (
                          <span>{getStudentInitials(student.name)}</span>
                        )}
                      </div>

                      <div className="admin-student-info">
                        <div className="admin-student-title-row">
                          <h3>{student.name}</h3>
                          <StatusBadge status={student.status || 'unplaced'} />
                        </div>

                        <p>{student.track || 'General Track'}</p>

                        <div className="admin-student-meta">
                          <span>📍 {cityLabel || 'Not specified'}</span>
                          <span>{student.level || '—'}</span>
                          <span>✉ {student.email || 'No email'}</span>
                        </div>
                      </div>

                      <div className="admin-student-progress">
                        <div
                          className="admin-student-progress-ring"
                          style={{ '--percent': percent }}
                        >
                          <span>{percent}%</span>
                        </div>

                        <p>Profile Complete</p>
                      </div>
                    </div>

                    <div className="admin-student-skills">
                      <p>Skills</p>

                      <div>
                        {skills.length ? (
                          skills.map((skill) => <span key={skill}>{skill}</span>)
                        ) : (
                          <span>No skills</span>
                        )}
                      </div>
                    </div>

                    <div className="admin-student-internship">
                      <div>
                        <span>Current Internship</span>
                        <h4>{internship.company}</h4>
                        <p>{internship.offer}</p>
                      </div>

                      {internship.status !== 'none' ? (
                        <strong className={`internship-${internship.status}`}>
                          {internship.status === 'validated'
                            ? 'Validated'
                            : internship.status === 'pending'
                              ? 'Pending Validation'
                              : internship.status}
                        </strong>
                      ) : null}

                      {internship.date ? <small>{internship.date}</small> : null}
                    </div>

                    <div className="admin-student-actions">
                      <button
                        type="button"
                        className="admin-student-btn"
                        onClick={() => {
                          setSelectedStudentId(student.id);
                        }}
                      >
                        View
                      </button>

                      <button
                          type="button"
                          className="admin-student-btn"
                          onClick={() => {
                            const raw = (data.students || []).find((s) => s.id === student.id) || null;
                            setMessageStudent(raw);
                          }}
                        >
                        Message
                      </button>

                      <button
                        type="button"
                        className="admin-student-btn admin-student-btn-primary"
                        disabled={placementsCount === 0}
                        onClick={() => setPlacementsStudentId(student.id)}
                      >
                        View Placements
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No students found"
              description="Try changing your search or filters."
            />
          )}

          <div className="admin-students-footer">
            <span>
              Showing {filteredStudents.length ? 1 : 0} to {filteredStudents.length} of{' '}
              {students.length} students
            </span>

            <div>
              <button type="button">‹</button>
              <button type="button" className="active">
                1
              </button>
              <button type="button">›</button>
            </div>
          </div>
        </div>

        {selectedStudent && (
          <div
            className="admin-simple-modal-backdrop"
            onClick={() => setSelectedStudentId(null)}
            style={{ overflowY: 'auto', padding: '40px 20px', alignItems: 'flex-start' }}
          >
            <div 
              style={{ maxWidth: '1000px', width: '100%', margin: '0 auto', background: 'white', borderRadius: '12px', overflow: 'hidden', position: 'relative' }} 
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedStudentId(null)} 
                style={{ position: 'absolute', top: '15px', right: '20px', zIndex: 10, background: '#f3f4f6', border: 'none', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4b5563' }}
              >
                ×
              </button>
              <div style={{ padding: '20px 0' }}>
                <StudentCvPreview profile={selectedStudent} />
              </div>
            </div>
          </div>
        )}

        {placementsStudentId ? (
          <div
            className="admin-simple-modal-backdrop"
            onClick={() => setPlacementsStudentId(null)}
            style={{ overflowY: 'auto', padding: '40px 20px', alignItems: 'flex-start' }}
          >
            <div
              className="admin-simple-modal"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: 760, width: '100%' }}
            >
              <div className="admin-simple-modal-head">
                <div>
                  <p>Placements</p>
                  <h2>Accepted offers</h2>
                </div>
                <button type="button" onClick={() => setPlacementsStudentId(null)}>
                  ×
                </button>
              </div>

              <div style={{ padding: 18 }}>
                {(placementsByStudentId.get(placementsStudentId) || []).length ? (
                  (placementsByStudentId.get(placementsStudentId) || []).map((p) => (
                    <div key={`${p.agreementId}-${p.applicationId}`} className="admin-row-card" style={{ marginBottom: 12 }}>
                      <div className="admin-row-left">
                        <div className="admin-row-title">
                          <h3 style={{ margin: 0 }}>{p.offerTitle}</h3>
                          <StatusBadge status={p.status} />
                        </div>
                        <div className="admin-meta">
                          <span>{p.companyName}</span>
                          {p.acceptedAt ? <span>{new Date(p.acceptedAt).toLocaleDateString()}</span> : null}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyState title="No placements found" description="This student has no accepted offers yet." />
                )}
              </div>

              <div className="admin-simple-modal-actions">
                <button type="button" className="admin-student-btn" onClick={() => setPlacementsStudentId(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {messageStudent && (
          <div className="admin-simple-modal-backdrop" onClick={closeMessageModal}>
            <div className="admin-simple-modal" onClick={(e) => e.stopPropagation()}>
              <div className="admin-simple-modal-head">
                <div>
                  <p>Send Message</p>
                  <h2>{messageStudent.name}</h2>
                </div>

                <button type="button" onClick={closeMessageModal}>
                  ×
                </button>
              </div>

              <textarea
                className="admin-simple-textarea"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Write your message here..."
              />

              <div className="admin-simple-modal-actions">
                <button type="button" className="admin-student-btn" onClick={closeMessageModal}>
                  Cancel
                </button>

                <button
                  type="button"
                  className="admin-student-btn admin-student-btn-primary"
                  onClick={sendMessage}
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
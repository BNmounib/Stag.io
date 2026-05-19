import React, { useEffect, useMemo, useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminTopbar from './AdminTopbar';
import ConventionPreview from '../shared/ConventionPreview';
import SignatureModal from '../shared/SignatureModal';
import StudentCvPreview from '../shared/StudentCvPreview';
import CompanyProfilePreview from '../shared/CompanyProfilePreview';
import { useAdmin } from '../context/AdminContext';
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

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'NA'
  );
}

function formatDate(dateValue) {
  if (!dateValue) return 'Not specified';

  const d = new Date(dateValue);

  if (Number.isNaN(d.getTime())) return String(dateValue);

  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function buildTimeline(item) {
  const submittedAt = item.submittedAt || item.createdAt || '2026-02-20T10:30:00';
  const acceptedAt = item.acceptedAt || '2026-02-21T14:15:00';
  const generatedAt = item.uploadedAt || '2026-02-22T11:20:00';
  const reviewedAt = item.reviewedAt || item.validationDate || '2026-02-22T11:25:00';

  const status = String(item.status || 'pending').toLowerCase();

  const steps = [];

  // Step 1: Application sent by student
  steps.push({
    label: 'Application sent by student',
    date: submittedAt,
    type: 'done'
  });

  // Step 2: Accepted by company
  steps.push({
    label: 'Accepted by company',
    date: acceptedAt,
    type: 'done'
  });

  // Step 3: Convention generated
  steps.push({
    label: 'Convention generated',
    date: generatedAt,
    type: 'done'
  });

  if (status === 'rejected' || status === 'admin_rejected') {
    // Admin signed (Rejected)
    steps.push({
      label: 'Admin signed',
      date: reviewedAt,
      type: 'rejected'
    });
    // Company signed (Not reached)
    steps.push({
      label: 'Company signed',
      date: '',
      type: 'not_reached'
    });
    // Convention completed (Not reached)
    steps.push({
      label: 'Convention completed',
      date: '',
      type: 'not_reached'
    });
  } else if (status === 'pending' || status === 'accepted') {
    // Admin signed (Pending/Waiting)
    steps.push({
      label: 'Admin signed',
      date: '',
      type: 'pending'
    });
    // Company signed (Not reached)
    steps.push({
      label: 'Company signed',
      date: '',
      type: 'not_reached'
    });
    // Convention completed (Not reached)
    steps.push({
      label: 'Convention completed',
      date: '',
      type: 'not_reached'
    });
  } else if (status === 'validated' || status === 'admin_validated') {
    // Admin signed (Done)
    steps.push({
      label: 'Admin signed',
      date: reviewedAt,
      type: 'done'
    });
    // Company signed (Pending/Waiting)
    steps.push({
      label: 'Company signed',
      date: '',
      type: 'pending'
    });
    // Convention completed (Not reached)
    steps.push({
      label: 'Convention completed',
      date: '',
      type: 'not_reached'
    });
  } else if (status === 'company_signed') {
    // Admin signed (Done)
    steps.push({
      label: 'Admin signed',
      date: reviewedAt,
      type: 'done'
    });
    // Company signed (Done)
    steps.push({
      label: 'Company signed',
      date: reviewedAt,
      type: 'done'
    });
    // Convention completed (Pending/Waiting)
    steps.push({
      label: 'Convention completed',
      date: '',
      type: 'pending'
    });
  } else if (status === 'completed') {
    // Admin signed (Done)
    steps.push({
      label: 'Admin signed',
      date: reviewedAt,
      type: 'done'
    });
    // Company signed (Done)
    steps.push({
      label: 'Company signed',
      date: reviewedAt,
      type: 'done'
    });
    // Convention completed (Done)
    steps.push({
      label: 'Convention completed',
      date: reviewedAt,
      type: 'done'
    });
  }

  return steps;
}

function fallbackDocuments(item) {
  if (Array.isArray(item.documents) && item.documents.length) {
    return item.documents.map((doc, index) => ({
      id: doc.id || `${item.id}-doc-${index}`,
      name: doc.name || `Document ${index + 1}.pdf`,
      size: doc.size || 'PDF - 200 KB'
    }));
  }

  return [
    {
      id: `${item.id}-student-cv`,
      name: 'Student CV.pdf',
      size: 'PDF - 210 KB'
    },
    {
      id: `${item.id}-company-profile`,
      name: 'Company Profile.pdf',
      size: 'PDF - 180 KB'
    },
    {
      id: `${item.id}-convention`,
      name: 'Convention.pdf',
      size: 'PDF - 320 KB'
    }
  ];
}

const getValidationFilterStatus = (rawStatus) => {
  const status = String(rawStatus || '').toLowerCase();

  if (['validated', 'admin_validated', 'company_signed', 'completed'].includes(status)) {
    return 'validated';
  }

  if (['admin_rejected', 'rejected_by_admin', 'rejected'].includes(status)) {
    return 'rejected';
  }

  return 'pending';
};

export default function AdminValidation() {
  const { data, setValidationStatus, signValidationDocument } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [companyFilter, setCompanyFilter] = useState(ALL);
  const [wilayaFilter, setWilayaFilter] = useState(ALL);
  const [sortBy, setSortBy] = useState('newest');

  const [localStatuses, setLocalStatuses] = useState({});
  const [validationDates, setValidationDates] = useState({});

  const [selectedRequestId, setSelectedRequestId] = useState(null);

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const [conventionPreviewOpen, setConventionPreviewOpen] = useState(false);
  const [studentCvPreviewOpen, setStudentCvPreviewOpen] = useState(false);
  const [companyProfilePreviewOpen, setCompanyProfilePreviewOpen] = useState(false);
  
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);
  const [adminSignature, setAdminSignature] = useState('');

  const students = Array.isArray(data.students) ? data.students : [];
  const companies = Array.isArray(data.companies) ? data.companies : [];
  const validations = Array.isArray(data.validations) ? data.validations : [];

  const validationRequests = useMemo(() => {
    return validations.map((item, index) => {
      const student = item.application?.student || {};
      const studentUser = student.user || {};
      const company = item.application?.offer?.company || {};
      const offer = item.application?.offer || {};

      const requestId = item.id;
      const studentCity = student.wilaya || student.city || '';
      const companyCity = company.city || company.location || company.wilaya || '';

      const currentStatus = item.validation_status || 'pending';
      const currentValidationDate = item.updated_at || '';

      return {
        id: requestId,
        requestCode: item.agreement_number || `#VAL-2026-${String(index + 147).padStart(4, '0')}`,

        status: currentStatus,
        validationDate: currentValidationDate,

        studentId: student.student_id || 'N/A',
        studentSsn: student.social_security_number || 'N/A',
        studentName: student.full_name || studentUser.name || 'Unknown Student',
        studentEmail: studentUser.email || 'No email',
        studentPhone: student.phone || '0551 23 45 67',
        studentLevel: student.level || 'L3',
        studentTrack: student.speciality || student.field_of_study || 'General Track',
        studentCity: normalizeWilayaValue(studentCity),

        companyId: company.id || null,
        companyName: company.name || 'Unknown Company',
        companyEmail: company.email || 'No email',
        companyPhone: company.phone || company.companyNumber || '041 23 45 67',
        companySector: company.sector || company.industry || company.category || 'Company Sector',
        companyCity: normalizeWilayaValue(companyCity),

        offerTitle: offer.title || 'Internship Offer',
        workMode: offer.work_mode || offer.mode || 'Hybrid',
        duration: offer.duration || '3 Months',
        startDate: item.start_date || '2026-03-01',
        endDate: item.end_date || '2026-06-01',
        
        admin_signature: item.admin_signature,
        studentSignature: item.student_signature,
        companySignature: item.company_signature,

        documents: fallbackDocuments({ ...item, id: requestId }),
        timeline: buildTimeline({
          ...item,
          id: requestId,
          status: currentStatus,
          validationDate: currentValidationDate,
          submittedAt: item.application?.created_at,
          acceptedAt: item.application?.updated_at,
          uploadedAt: item.created_at,
          reviewedAt: item.updated_at
        })
      };
    });
  }, [validations, localStatuses, validationDates]);

  const companyOptions = useMemo(() => {
    return [
      ...new Set(validationRequests.map((item) => item.companyName).filter(Boolean))
    ];
  }, [validationRequests]);

  const filteredRequests = useMemo(() => {
    const q = search.toLowerCase().trim();

    const results = validationRequests.filter((request) => {
      const haystack = [
        request.studentName,
        request.companyName,
        request.offerTitle,
        request.studentTrack,
        request.studentLevel,
        request.studentCity,
        request.companyCity,
        request.status
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch = !q || haystack.includes(q);
      const matchesStatus =
        statusFilter === ALL ||
        getValidationFilterStatus(request.status) === statusFilter;
      const matchesCompany =
        companyFilter === ALL || request.companyName === companyFilter;

      const matchesWilaya =
        wilayaFilter === ALL ||
        request.studentCity === wilayaFilter ||
        request.companyCity === wilayaFilter;

      return matchesSearch && matchesStatus && matchesCompany && matchesWilaya;
    });

    if (sortBy === 'name') {
      return [...results].sort((a, b) =>
        a.studentName.localeCompare(b.studentName)
      );
    }

    if (sortBy === 'company') {
      return [...results].sort((a, b) =>
        a.companyName.localeCompare(b.companyName)
      );
    }

    if (sortBy === 'oldest') {
      return [...results].sort(
        (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      );
    }

    return [...results].sort(
      (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    );
  }, [
    validationRequests,
    search,
    statusFilter,
    companyFilter,
    wilayaFilter,
    sortBy
  ]);

  useEffect(() => {
    if (!filteredRequests.length) {
      setSelectedRequestId(null);
      return;
    }

    const exists = filteredRequests.some((item) => item.id === selectedRequestId);

    if (!selectedRequestId || !exists) {
      setSelectedRequestId(filteredRequests[0].id);
    }
  }, [filteredRequests, selectedRequestId]);

  const selectedRequest =
    filteredRequests.find((item) => item.id === selectedRequestId) || null;

  const totalRequests = validationRequests.length;

  const pendingCount = validationRequests.filter(
    (item) => getValidationFilterStatus(item.status) === 'pending'
  ).length;

  const validatedCount = validationRequests.filter(
    (item) => getValidationFilterStatus(item.status) === 'validated'
  ).length;

  const rejectedCount = validationRequests.filter(
    (item) => getValidationFilterStatus(item.status) === 'rejected'
  ).length;

  const handleValidateClick = () => {
    if (!selectedRequest) return;
    if (selectedRequest.status === 'validated') {
      setConventionPreviewOpen(true);
      return;
    }
    if (selectedRequest.status === 'rejected') {
      alert('This request has been rejected and cannot be validated.');
      return;
    }
    setSignatureModalOpen(true);
  };

  const handleSaveSignatureAndValidate = async (signatureImage) => {
    if (!selectedRequest) return;

    if (!signatureImage) {
      alert('Admin signature is required before validation.');
      return;
    }

    try {
      setAdminSignature(signatureImage);
      await signValidationDocument(selectedRequest.id, signatureImage);
      
      setSignatureModalOpen(false);
      setConventionPreviewOpen(true);
    } catch (e) {
      alert("Failed to sign agreement.");
    }
  };

  const openRejectModal = () => {
    if (!selectedRequest) return;
    setRejectModalOpen(true);
  };

  const closeRejectModal = () => {
    setRejectModalOpen(false);
    setRejectReason('');
  };

  const confirmReject = async () => {
    if (!selectedRequest) return;

    if (!rejectReason.trim()) {
      alert('Please write a reject reason.');
      return;
    }

    try {
      await setValidationStatus(selectedRequest.id, 'rejected', rejectReason);
      
      closeRejectModal();

      if (statusFilter === 'pending') {
        alert('Internship rejected successfully. You can view it in Rejected validations.');
      } else {
        alert('Internship rejected successfully.');
      }
    } catch (e) {
      alert("Failed to reject request.");
    }
  };

  return (
    <div className="admin-page">
      <AdminSidebar />

      <main className="admin-main">
        <AdminTopbar />

        <div className="admin-validation-page">
          <div className="admin-validation-head">
            <div>
              <h1 className="admin-section-title">Validation Requests</h1>

              <p className="admin-section-subtitle">
                Review internship agreements and approve final placements
              </p>
            </div>
          </div>

          <div className="admin-validation-stats">
            <div className="admin-validation-stat-card">
              <div className="admin-validation-stat-icon admin-validation-stat-total">
                📁
              </div>

              <div>
                <span>Total Requests</span>
                <strong>{totalRequests}</strong>
              </div>
            </div>

            <div className="admin-validation-stat-card">
              <div className="admin-validation-stat-icon admin-validation-stat-pending">
                🕒
              </div>

              <div>
                <span>Pending</span>
                <strong>{pendingCount}</strong>
              </div>
            </div>

            <div className="admin-validation-stat-card">
              <div className="admin-validation-stat-icon admin-validation-stat-validated">
                ✅
              </div>

              <div>
                <span>Validated</span>
                <strong>{validatedCount}</strong>
              </div>
            </div>

            <div className="admin-validation-stat-card">
              <div className="admin-validation-stat-icon admin-validation-stat-rejected">
                ✖
              </div>

              <div>
                <span>Rejected</span>
                <strong>{rejectedCount}</strong>
              </div>
            </div>
          </div>

          <div className="admin-validation-toolbar">
            <div className="admin-validation-search">
              <span>🔍</span>

              <input
                type="text"
                placeholder="Search by student name, company, offer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="admin-validation-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value={ALL}>All Status</option>
              <option value="pending">Pending</option>
              <option value="validated">Validated</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              className="admin-validation-select"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
            >
              <option value={ALL}>All Companies</option>

              {companyOptions.map((company) => (
                <option key={company} value={company}>
                  {company}
                </option>
              ))}
            </select>

            <select
              className="admin-validation-select"
              value={wilayaFilter}
              onChange={(e) => setWilayaFilter(e.target.value)}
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
              className="admin-validation-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Sort by: Newest</option>
              <option value="oldest">Sort by: Oldest</option>
              <option value="name">Sort by: Student Name</option>
              <option value="company">Sort by: Company</option>
            </select>
          </div>

          <div className="admin-validation-layout">
            <div className="admin-validation-list">
              {filteredRequests.length ? (
                filteredRequests.map((request) => (
                  <button
                    key={request.id}
                    type="button"
                    className={`admin-validation-request-card ${
                      selectedRequestId === request.id ? 'active' : ''
                    }`}
                    onClick={() => setSelectedRequestId(request.id)}
                  >
                    <div className="admin-validation-request-top">
                      <div className="admin-validation-avatar">
                        {getInitials(request.studentName)}
                      </div>

                      <div className="admin-validation-request-content">
                        <div className="admin-validation-request-title-row">
                          <h3>{request.studentName}</h3>
                          <StatusBadge 
                            status={getValidationFilterStatus(request.status) === 'validated' ? 'accepted' : getValidationFilterStatus(request.status)} 
                            label={getValidationFilterStatus(request.status) === 'validated' ? 'Validated' : undefined} 
                          />
                        </div>

                        <p>{request.offerTitle}</p>

                        <div className="admin-validation-request-meta">
                          <span>{request.companyName}</span>
                          <span>•</span>
                          <span>
                            {request.studentCity ||
                              request.companyCity ||
                              'Not specified'}
                          </span>
                        </div>

                        <div className="admin-validation-request-dates">
                          <span>🗓 {formatDate(request.startDate)}</span>
                          <span>→</span>
                          <span>{formatDate(request.endDate)}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <div className="admin-validation-empty">
                  <EmptyState
                    title="No validation requests found"
                    description="Try changing your search or filters."
                  />
                </div>
              )}
            </div>

            <div className="admin-validation-panel">
              {selectedRequest ? (
                <>
                  <div className="admin-validation-panel-head">
                    <div>
                      <h2>Validation Details</h2>
                    </div>

                    <div className="admin-validation-request-id">
                      Request ID: {selectedRequest.requestCode}
                    </div>
                  </div>

                  <div className="admin-validation-info-grid">
                    <div className="admin-validation-info-card">
                      <div className="admin-validation-info-label">
                        Student Information
                      </div>

                      <div className="admin-validation-info-main">
                        <div className="admin-validation-info-avatar">
                          {getInitials(selectedRequest.studentName)}
                        </div>

                        <div>
                          <h4>{selectedRequest.studentName}</h4>
                          <p>Email: {selectedRequest.studentEmail}</p>
                          <p>Phone: {selectedRequest.studentPhone}</p>

                          <div className="admin-validation-mini-tags">
                            <span>{selectedRequest.studentLevel}</span>
                            <span>{selectedRequest.studentTrack}</span>
                          </div>

                          <p>📍 {selectedRequest.studentCity || 'Not specified'}</p>
                        </div>
                      </div>
                    </div>

                    <div className="admin-validation-info-card">
                      <div className="admin-validation-info-label">
                        Company Information
                      </div>

                      <div className="admin-validation-info-main">
                        <div className="admin-validation-info-avatar admin-validation-info-avatar-company">
                          {getInitials(selectedRequest.companyName)}
                        </div>

                        <div>
                          <h4>{selectedRequest.companyName}</h4>
                          <p>Sector: {selectedRequest.companySector}</p>
                          <p>Email: {selectedRequest.companyEmail}</p>
                          <p>Phone: {selectedRequest.companyPhone}</p>
                          <p>📍 {selectedRequest.companyCity || 'Not specified'}</p>
                        </div>
                      </div>
                    </div>

                    <div className="admin-validation-info-card">
                      <div className="admin-validation-info-label">
                        Offer Information
                      </div>

                      <div className="admin-validation-offer-box">
                        <h4>{selectedRequest.offerTitle}</h4>
                        <p>Work mode: {selectedRequest.workMode}</p>
                        <p>Duration: {selectedRequest.duration}</p>
                        <p>
                          Period: {formatDate(selectedRequest.startDate)} →{' '}
                          {formatDate(selectedRequest.endDate)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="admin-validation-bottom-grid">
                    <div className="admin-validation-docs-card">
                      <h3>Documents</h3>

                      <div className="admin-validation-docs-list">
                        {selectedRequest.documents.map((doc) => (
                          <div key={doc.id} className="admin-validation-doc-row">
                            <div>
                              <strong>{doc.name}</strong>
                              <span>{doc.size}</span>
                            </div>

                            <button
                              type="button"
                              className="admin-validation-doc-btn"
                              onClick={() => {
                                if (doc.name.includes('Student CV')) {
                                  setStudentCvPreviewOpen(true);
                                } else if (doc.name.includes('Company Profile')) {
                                  setCompanyProfilePreviewOpen(true);
                                } else {
                                  setConventionPreviewOpen(true);
                                }
                              }}
                            >
                              Preview
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="admin-validation-timeline-card">
                      <h3>Request Timeline</h3>

                      <div className="admin-validation-timeline">
                        {selectedRequest.timeline.map((step, index) => (
                          <div
                            key={`${step.label}-${index}`}
                            className={`admin-validation-timeline-item ${step.type}`}
                          >
                            <div className="admin-validation-timeline-dot" />

                            <div className="admin-validation-timeline-content">
                              <strong>{step.label}</strong>
                              {step.date ? (
                                <span>{formatDate(step.date)}</span>
                              ) : step.type === 'pending' ? (
                                <span style={{ opacity: 0.7, fontStyle: 'italic' }}>Pending...</span>
                              ) : null}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="admin-validation-actions">
                    <div className="admin-validation-actions-right" style={{ marginLeft: 'auto' }}>
                      {selectedRequest.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            className="admin-validation-action-reject"
                            onClick={openRejectModal}
                          >
                            Reject
                          </button>

                          <button
                            type="button"
                            className="admin-validation-action-approve"
                            onClick={handleValidateClick}
                          >
                            Validate
                          </button>
                        </>
                      )}

                      {['validated', 'company_signed'].includes(selectedRequest.status) && (
                        <button
                          type="button"
                          className="admin-validation-action-approve"
                          onClick={() => setConventionPreviewOpen(true)}
                        >
                          Preview / Print Agreement
                        </button>
                      )}

                      {selectedRequest.status === 'completed' && (
                        <button
                          type="button"
                          className="admin-validation-action-completed"
                          onClick={() => setConventionPreviewOpen(true)}
                        >
                          Completed
                        </button>
                      )}

                      {['rejected', 'admin_rejected'].includes(selectedRequest.status) && (
                        <button
                          type="button"
                          className="admin-validation-action-reject"
                          disabled
                        >
                          Rejected
                        </button>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="admin-validation-empty-panel">
                  <EmptyState
                    title="No request selected"
                    description="Select a validation request from the list."
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {rejectModalOpen && (
          <div className="admin-validation-modal-backdrop" onClick={closeRejectModal}>
            <div
              className="admin-validation-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="admin-validation-modal-head">
                <div>
                  <p>Reject Validation</p>
                  <h3>{selectedRequest?.studentName}</h3>
                </div>

                <button type="button" onClick={closeRejectModal}>
                  ×
                </button>
              </div>

              <div className="admin-validation-modal-body">
                <label>Reason</label>

                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Write the reject reason here..."
                />
              </div>

              <div className="admin-validation-modal-actions">
                <button
                  type="button"
                  className="admin-validation-action-ghost"
                  onClick={closeRejectModal}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="admin-validation-action-reject"
                  onClick={confirmReject}
                >
                  Confirm Reject
                </button>
              </div>
            </div>
          </div>
        )}

        {conventionPreviewOpen && (
          <ConventionPreview
            request={selectedRequest}
            adminSignature={adminSignature}
            validationDate={selectedRequest?.validationDate}
            onClose={() => setConventionPreviewOpen(false)}
          />
        )}

        {studentCvPreviewOpen && selectedRequest && (
          <div className="admin-simple-modal-backdrop" onClick={() => setStudentCvPreviewOpen(false)} style={{ overflowY: 'auto', padding: '40px 20px', alignItems: 'flex-start' }}>
            <div style={{ maxWidth: '1000px', width: '100%', margin: '0 auto', background: 'white', borderRadius: '12px', overflow: 'hidden', position: 'relative' }} onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setStudentCvPreviewOpen(false)} style={{ position: 'absolute', top: '15px', right: '20px', zIndex: 10, background: '#f3f4f6', border: 'none', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4b5563' }}>×</button>
              <div style={{ padding: '20px 0' }}>
                <StudentCvPreview profile={students.find(s => s.id === selectedRequest.studentId) || { fullName: selectedRequest.studentName, email: selectedRequest.studentEmail, phone: selectedRequest.studentPhone, city: selectedRequest.studentCity, track: selectedRequest.studentTrack, level: selectedRequest.studentLevel }} />
              </div>
            </div>
          </div>
        )}

        {companyProfilePreviewOpen && selectedRequest && (
          <div className="admin-simple-modal-backdrop" onClick={() => setCompanyProfilePreviewOpen(false)} style={{ overflowY: 'auto', padding: '40px 20px', alignItems: 'flex-start' }}>
            <div style={{ maxWidth: '800px', width: '100%', margin: '0 auto', background: 'transparent', position: 'relative' }} onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setCompanyProfilePreviewOpen(false)} style={{ position: 'absolute', top: '15px', right: '15px', zIndex: 10, background: '#f3f4f6', border: 'none', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4b5563' }}>×</button>
              <CompanyProfilePreview company={companies.find(c => c.id === selectedRequest.companyId) || { name: selectedRequest.companyName, sector: selectedRequest.companySector, email: selectedRequest.companyEmail, phone: selectedRequest.companyPhone, city: selectedRequest.companyCity }} />
            </div>
          </div>
        )}

        {signatureModalOpen && (
          <SignatureModal
            title="Administration Signature"
            subtitle="Add your signature before validating this agreement"
            onClose={() => setSignatureModalOpen(false)}
            onSave={handleSaveSignatureAndValidate}
            role="admin"
          />
        )}
      </main>
    </div>
  );
}
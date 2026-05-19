import React, { useState, useEffect } from 'react';
import './admin.css';
import { getAgreement as adminGetAgreement } from '../api/admin';
import { getAgreement as studentGetAgreement } from '../api/student';
import { getAgreement as companyGetAgreement } from '../api/company';

function formatDisplayDate(dateValue) {
  if (!dateValue) return 'To be defined';

  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);

  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

export default function ConventionPreview({
  request,
  adminSignature: adminSignatureProp,
  validationDate,
  onClose
}) {
  const [agreement, setAgreement] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!request) return null;

  const role = localStorage.getItem('stagio_role');
  const agreementId = request.id || request.agreementId;

  useEffect(() => {
    if (!agreementId) return;

    const fetchAgreement = async () => {
      setLoading(true);

      try {
        let data;

        if (role === 'admin') {
          data = await adminGetAgreement(agreementId);
        } else if (role === 'company') {
          data = await companyGetAgreement(agreementId);
        } else {
          data = await studentGetAgreement(agreementId);
        }

        setAgreement(data);
      } catch (e) {
        console.error('Failed to fetch agreement:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchAgreement();
  }, [agreementId, role]);

  useEffect(() => {
    return () => {
      document.body.classList.remove('print-convention-preview');
      window.onafterprint = null;
    };
  }, []);

  const isRejected =
    String(agreement?.validation_status || request.validation_status || '').toLowerCase() === 'rejected' ||
    String(agreement?.application?.status || request.applicationStatus || '').toLowerCase() === 'admin_rejected' ||
    String(request.status || '').toLowerCase() === 'rejected';

  const adminSigRaw =
    agreement?.admin_signature ||
    adminSignatureProp ||
    request.admin_signature ||
    null;

  const adminSig = isRejected ? null : adminSigRaw;
  const companySig = agreement?.company_signature || request.companySignature || null;
  const studentSig = agreement?.student_signature || request.studentSignature || null;

  const student = agreement?.application?.student || {};
  const studentUser = student.user || {};
  const company = agreement?.application?.offer?.company || {};
  const offer = agreement?.application?.offer || {};

  const studentName = student.full_name || studentUser.name || request.studentName || 'Student';
  const companyName = company.name || request.companyName || 'Company';
  const companySector = company.sector || request.companySector || '';
  const companyCity = company.city || request.companyCity || '';
  const companyEmail = company.email || request.companyEmail || '';
  const offerTitle = offer.title || request.offerTitle || 'Internship';

  const studentId = student.student_id || request.studentId || 'N/A';
  const studentSsn = student.social_security_number || request.studentSsn || 'N/A';
  const studentPhone = student.phone || request.studentPhone || '';
  const studentLevel = student.level || '';

  const duration = offer.duration || request.duration || '';
  const startDate = agreement?.start_date || request.startDate || '';
  const endDate = agreement?.end_date || request.endDate || '';
  const supervisor = agreement?.supervisor || request.supervisor || 'Not assigned';
  const issueDate = agreement?.issue_date || validationDate || null;
  const agreementNumber = agreement?.agreement_number || request.requestCode || '';
  const rejectionReason = agreement?.rejection_reason || request.rejectionReason || '';

  const handlePrint = () => {
    document.body.classList.add('print-convention-preview');

    const cleanup = () => {
      document.body.classList.remove('print-convention-preview');
      window.onafterprint = null;
    };

    window.onafterprint = cleanup;

    setTimeout(() => {
      window.print();
      setTimeout(cleanup, 1200);
    }, 120);
  };

  return (
    <div
      className="admin-simple-modal-backdrop convention-modal-backdrop"
      onClick={onClose}
      style={{
        overflowY: 'auto',
        padding: '40px 20px',
        alignItems: 'flex-start'
      }}
    >
      <div
        className="admin-simple-modal convention-modal"
        style={{ width: 'min(1040px, 100%)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="admin-simple-modal-head convention-modal-head no-print" style={{ marginBottom: 14 }}>
          <div>
            <p>Document preview</p>
            <h2 style={{ marginBottom: 0 }}>Internship Agreement</h2>
          </div>

          <div className="convention-actions">
            <button
              type="button"
              className="convention-btn-print"
              onClick={handlePrint}
            >
              Print / Save as PDF
            </button>

            <button
              type="button"
              className="convention-btn-light"
              onClick={onClose}
              aria-label="Close preview"
            >
              ×
            </button>
          </div>
        </div>

        {loading && (
          <div
            className="no-print"
            style={{
              textAlign: 'center',
              padding: '14px 0',
              color: '#64748b'
            }}
          >
            Loading agreement data...
          </div>
        )}

        <div id="conventionPrintPaper" className="convention-print-paper">
          <div className="convention-title-block">
            <h1>INTERNSHIP AGREEMENT</h1>

            {agreementNumber && (
              <p>Agreement N°: {agreementNumber}</p>
            )}

            <h2>BETWEEN</h2>
          </div>

          <div className="convention-parties">
            <div className="convention-party-box">
              <div className="convention-party-title">The University</div>

              <div className="convention-party-content">
                <strong>IFA / Université de Sétif 1</strong>
                <br />
                Faculty: NTIC
                <br />
                Department: IFA
                <br />
                Constantine, Algeria
              </div>
            </div>

            <div className="convention-and">AND</div>

            <div className="convention-party-box">
              <div className="convention-party-title">The Company</div>

              <div className="convention-party-content">
                <strong>{companyName}</strong>
                <br />
                Sector: {companySector}
                <br />
                Location: {companyCity}
                <br />
                {companyEmail}
              </div>
            </div>
          </div>

          <div className="convention-student-box">
            <div className="convention-student-title">
              STUDENT INFORMATION
            </div>

            <div className="convention-student-info-grid">
              <div><span>Full name:</span> {studentName}</div>
              <div><span>Faculty:</span> NTIC</div>
              <div><span>Department:</span> IFA</div>
              <div><span>Student ID:</span> {studentId}</div>
              <div><span>Social Security Number:</span> {studentSsn}</div>
              <div><span>Phone:</span> {studentPhone}</div>
              <div><span>Prepared diploma:</span> {studentLevel}</div>
              <div><span>Internship topic:</span> {offerTitle}</div>
              <div><span>Pedagogical supervisor:</span> {supervisor}</div>
              <div><span>Internship duration:</span> {duration}</div>
              <div><span>Internship start date:</span> {formatDisplayDate(startDate)}</div>
              <div><span>Internship end date:</span> {formatDisplayDate(endDate)}</div>
            </div>
          </div>

          {isRejected ? (
            <div className="convention-rejection-box">
              <div>Rejected by administration</div>

              {rejectionReason ? (
                <p>
                  <span>Reason:</span> {rejectionReason}
                </p>
              ) : (
                <p>No rejection reason provided.</p>
              )}
            </div>
          ) : null}

          <div className="convention-note-line">
            Established in two original copies: one for the University and one for the Company.
          </div>

          <div className="convention-issued">
            Issued at Constantine on: {formatDisplayDate(issueDate || new Date())}
          </div>

          <div className="convention-signatures-grid">
            <div className="convention-signature-cell">
              <div className="convention-signature-title">Student Signature</div>

              <div className="convention-signature-box">
                {studentSig ? (
                  <img src={studentSig} alt="Student" />
                ) : (
                  <span>Student signature pending</span>
                )}
              </div>
            </div>

            <div className="convention-signature-cell">
              <div className="convention-signature-title">For the Company</div>

              <div className="convention-signature-box">
                {companySig ? (
                  <img src={companySig} alt="Company" />
                ) : (
                  <span>Company signature pending</span>
                )}
              </div>
            </div>

            <div className="convention-signature-cell">
              <div className="convention-signature-title">
                For the University / Administration
              </div>

              <div className="convention-signature-box">
                {adminSig ? (
                  <img src={adminSig} alt="Admin" />
                ) : isRejected ? (
                  <span>Administration signature not available (rejected)</span>
                ) : (
                  <span>Administration signature pending</span>
                )}
              </div>
            </div>
          </div>

          <div className="convention-footer">
            STAG.IO - OFFICIAL INTERNSHIP MANAGEMENT PLATFORM
          </div>
        </div>
      </div>
    </div>
  );
}
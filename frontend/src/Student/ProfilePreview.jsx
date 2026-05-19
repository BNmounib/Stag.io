import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import './Layout.css';
import './ProfilePreview.css';
import { getProfile } from "../api/student";
import StudentCvPreview from '../shared/StudentCvPreview';

export default function ProfilePreview() {
  const navigate = useNavigate();
  const location = useLocation();

  const [profile, setProfile] = useState(location.state || {});
  const [loading, setLoading] = useState(!location.state);

  useEffect(() => {
    if (!location.state) {
      const fetchProfile = async () => {
        try {
          const data = await getProfile();
          setProfile(data.student_profile || data);
        } catch (error) {
          console.error("Failed to fetch profile", error);
        } finally {
          setLoading(false);
        }
      };
      fetchProfile();
    }
  }, [location.state]);

  const generateCV = () => {
    alert('Your CV is ready. You can now save it as PDF.');
    setTimeout(() => window.print(), 120);
  };

  return (
    <div className="sp-page">
      <Sidebar />

      <main className="sp-main">
        <Topbar />

        <div className="sp-title no-print">
          <h1>Profile Preview</h1>
          <p>Review your professional CV before generating the PDF.</p>
        </div>

        <div className="profile-actions-row no-print">
          <button
            className="sp-btn-secondary"
            type="button"
            onClick={() => navigate('/student/profile')}
          >
            ← Back to Edit
          </button>

          <button
            className="sp-btn-primary"
            type="button"
            onClick={generateCV}
          >
            Print / Save as PDF
          </button>
        </div>

        <section className="cv-preview-shell">
          <StudentCvPreview profile={profile} />
        </section>
      </main>
    </div>
  );
}
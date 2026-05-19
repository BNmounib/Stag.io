import React from 'react';
import '../Student/ProfilePreview.css'; // Make sure to import the CSS

const safeParseJSON = (val) => {
  if (typeof val === 'string' && val.trim().startsWith('[') && val.trim().endsWith(']')) {
    try {
      return JSON.parse(val);
    } catch (e) {
      return val;
    }
  }
  return val;
};

export const getProfileSkills = (profile) => {
  let rawSkills = profile?.skillsList || profile?.skills;
  rawSkills = safeParseJSON(rawSkills);

  if (Array.isArray(rawSkills)) {
    return rawSkills
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  return String(rawSkills || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

export const getList = (value) => {
  const parsed = safeParseJSON(value);
  if (Array.isArray(parsed)) {
    return parsed.map((item) => String(item).trim()).filter(Boolean);
  }

  return String(parsed || '')
    .split(/[,;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
};

export const formatDate = (value) => {
  if (!value) return 'Not specified';
  return value;
};

export default function StudentCvPreview({ profile }) {
  if (!profile) return null;

  const experiences = Array.isArray(profile.experiences)
    ? profile.experiences
    : [];

  const skills = getProfileSkills(profile);
  const languages = getList(profile.languages);
  const strengths = getList(profile.strengths);
  const availability = getList(profile.availability);

  return (
    <div className="cv-paper cv-modern-paper print-area" style={{ margin: '0 auto' }}>
      <aside className="cv-modern-sidebar">
        <div className="cv-modern-photo">
          {profile.photo ? (
            <img src={profile.photo} alt={profile.fullName || profile.full_name || 'Profile'} />
          ) : (
            <span>{((profile.fullName || profile.full_name || 'S').charAt(0)).toUpperCase()}</span>
          )}
        </div>

        <div className="cv-side-block">
          <h3>Contact</h3>
          <p className="cv-contact-item"><strong>Location:</strong> {profile.wilaya || 'Wilaya not specified'}</p>
          {profile.address && <p className="cv-contact-item"><strong>Address:</strong> {profile.address}</p>}
          <p className="cv-contact-item"><strong>Phone:</strong> {profile.phone || 'Phone not specified'}</p>
          <p className="cv-contact-item cv-contact-email"><strong>Email:</strong> {profile.email || profile?.user?.email || 'Email not specified'}</p>
        </div>

        <div className="cv-side-block">
          <h3>Languages</h3>
          <div className="cv-sidebar-badges-container">
            {languages.length ? (
              languages.map((language) => (
                <span className="cv-sidebar-badge" key={language}>
                  {language}
                </span>
              ))
            ) : (
              <span className="cv-sidebar-badge cv-badge-empty">Not specified</span>
            )}
          </div>
        </div>

        <div className="cv-side-block">
          <h3>Personal Details</h3>
          <p><strong>Birth Date:</strong> {formatDate(profile.birthDate || profile.birth_date)}</p>
          <p><strong>Gender:</strong> {profile.gender || 'Not specified'}</p>
          <p><strong>Nationality:</strong> {profile.nationality || 'Not specified'}</p>
        </div>

        <div className="cv-side-block">
          <h3>Availability</h3>
          <div className="cv-sidebar-badges-container">
            {availability.length ? (
              availability.map((item) => (
                <span className="cv-sidebar-badge cv-badge-availability" key={item}>
                  {item}
                </span>
              ))
            ) : (
              <span className="cv-sidebar-badge cv-badge-empty">Not specified</span>
            )}
          </div>
        </div>

        <div className="cv-side-block">
          <h3>Links</h3>
          {profile.github ? (
            <p className="cv-link-text"><strong>GitHub:</strong> <a href={profile.github.startsWith('http') ? profile.github : `https://${profile.github}`} target="_blank" rel="noopener noreferrer">{profile.github}</a></p>
          ) : null}
          {profile.portfolio ? (
            <p className="cv-link-text"><strong>Portfolio:</strong> <a href={profile.portfolio.startsWith('http') ? profile.portfolio : `https://${profile.portfolio}`} target="_blank" rel="noopener noreferrer">{profile.portfolio}</a></p>
          ) : null}
          {!profile.github && !profile.portfolio ? (
            <p className="cv-muted-text">Not provided</p>
          ) : null}
        </div>
      </aside>

      <main className="cv-modern-main">
        <header className="cv-modern-header">
          <h1>{profile.fullName || profile.full_name || 'Student Name'}</h1>
          <h2>
            {profile.speciality
              ? `${profile.speciality} Student`
              : 'Student'}
          </h2>
          <p className="cv-profile-summary">
            {profile.summary ||
              'Motivated student seeking an internship opportunity to apply academic knowledge, develop professional skills, and contribute to real workplace projects.'}
          </p>
        </header>

        <section className="cv-modern-section">
          <h3>Education</h3>
          <div className="cv-education-item">
            <strong className="cv-education-university">{profile.university || 'University not specified'}</strong>
            <span className="cv-education-speciality">{profile.speciality || 'Speciality not specified'}</span>
            {profile.level && <span className="cv-education-level">Academic Level: <strong>{profile.level}</strong></span>}
            <p className="cv-education-desc">
              {profile.education ||
                'Academic details will appear here after completing the profile.'}
            </p>
          </div>
        </section>

        <section className="cv-modern-section">
          <h3>Work Experience</h3>
          {experiences.length ? (
            <div className="cv-experience-list">
              {experiences.map((experience) => (
                <article className="cv-modern-experience" key={experience.id || Math.random()}>
                  <div className="cv-modern-experience-head">
                    <div>
                      <h4>{experience.title || 'Experience title not specified'}</h4>
                      <p className="cv-experience-company">{experience.company || 'Company not specified'}</p>
                    </div>
                    <span className="cv-experience-duration">{experience.from || 'From'} - {experience.to || 'To'}</span>
                  </div>
                  <p className="cv-experience-description">
                    {experience.description || 'No description added for this experience.'}
                  </p>
                  {experience.diplomaName ? (
                    <div className="cv-modern-certificate">
                      <span className="certificate-icon">🏆</span>
                      <span>Certificate: <strong>{experience.diplomaName}</strong></span>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          ) : (
            <p className="cv-muted">
              No experience added yet. You can add internships, part-time jobs,
              volunteering, academic projects, or training activities.
            </p>
          )}
        </section>

        <section className="cv-modern-section">
          <h3>Skills</h3>
          {skills.length ? (
            <div className="cv-modern-skills-grid">
              {skills.map((skill) => (
                <span className="cv-modern-skill-pill" key={skill}>
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="cv-muted">No skills added yet.</p>
          )}
        </section>

        <section className="cv-modern-section">
          <h3>Strengths</h3>
          {strengths.length ? (
            <ul className="cv-modern-strengths">
              {strengths.map((strength) => (
                <li key={strength}>
                  <span className="strength-bullet">✓</span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="cv-modern-strengths">
              <li>
                <span className="strength-bullet">✓</span>
                <span>Motivated and ready to learn in a professional environment.</span>
              </li>
              <li>
                <span className="strength-bullet">✓</span>
                <span>Good communication and teamwork spirit.</span>
              </li>
              <li>
                <span className="strength-bullet">✓</span>
                <span>Flexible and adaptable to different internship tasks.</span>
              </li>
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

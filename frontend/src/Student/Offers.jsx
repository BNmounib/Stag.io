import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import './Layout.css';
import './Offers.css';
import {
  getOffers,
  getProfile,
  applyToOffer,
  saveOffer,
  unsaveOffer
} from '../api/student';
import SearchFilterBar from '../shared/SearchFilterBar';
import EmptyState from '../shared/EmptyState';
import LoadingBlock from '../shared/LoadingBlock';
import StatusBadge from '../shared/StatusBadge';

const getCompanyName = (offer) => {
  if (!offer) return 'Unknown company';
  if (typeof offer.company === 'string') return offer.company;
  return offer.company?.name || offer.company_name || 'Unknown company';
};

const ALL = 'all';

const ALGERIAN_WILAYAS = [
  { code: '01', name: 'Adrar' },
  { code: '02', name: 'Chlef' },
  { code: '03', name: 'Laghouat' },
  { code: '04', name: 'Oum El Bouaghi' },
  { code: '05', name: 'Batna' },
  { code: '06', name: 'Bejaia' },
  { code: '07', name: 'Biskra' },
  { code: '08', name: 'Bechar' },
  { code: '09', name: 'Blida' },
  { code: '10', name: 'Bouira' },
  { code: '11', name: 'Tamanrasset' },
  { code: '12', name: 'Tebessa' },
  { code: '13', name: 'Tlemcen' },
  { code: '14', name: 'Tiaret' },
  { code: '15', name: 'Tizi Ouzou' },
  { code: '16', name: 'Algiers' },
  { code: '17', name: 'Djelfa' },
  { code: '18', name: 'Jijel' },
  { code: '19', name: 'Setif' },
  { code: '20', name: 'Saida' },
  { code: '21', name: 'Skikda' },
  { code: '22', name: 'Sidi Bel Abbes' },
  { code: '23', name: 'Annaba' },
  { code: '24', name: 'Guelma' },
  { code: '25', name: 'Constantine' },
  { code: '26', name: 'Medea' },
  { code: '27', name: 'Mostaganem' },
  { code: '28', name: "M'Sila" },
  { code: '29', name: 'Mascara' },
  { code: '30', name: 'Ouargla' },
  { code: '31', name: 'Oran' },
  { code: '32', name: 'El Bayadh' },
  { code: '33', name: 'Illizi' },
  { code: '34', name: 'Bordj Bou Arreridj' },
  { code: '35', name: 'Boumerdes' },
  { code: '36', name: 'El Tarf' },
  { code: '37', name: 'Tindouf' },
  { code: '38', name: 'Tissemsilt' },
  { code: '39', name: 'El Oued' },
  { code: '40', name: 'Khenchela' },
  { code: '41', name: 'Souk Ahras' },
  { code: '42', name: 'Tipaza' },
  { code: '43', name: 'Mila' },
  { code: '44', name: 'Ain Defla' },
  { code: '45', name: 'Naama' },
  { code: '46', name: 'Ain Temouchent' },
  { code: '47', name: 'Ghardaia' },
  { code: '48', name: 'Relizane' },
  { code: '49', name: 'Timimoun' },
  { code: '50', name: 'Bordj Badji Mokhtar' },
  { code: '51', name: 'Ouled Djellal' },
  { code: '52', name: 'Beni Abbes' },
  { code: '53', name: 'In Salah' },
  { code: '54', name: 'In Guezzam' },
  { code: '55', name: 'Touggourt' },
  { code: '56', name: 'Djanet' },
  { code: '57', name: "El M'Ghair" },
  { code: '58', name: 'El Meniaa' }
];

const SALARY_FILTERS = [
  { value: ALL, label: 'All salaries' },
  { value: 'unpaid', label: 'Unpaid / Not specified' },
  { value: '1-10000', label: '1 - 10,000 DZD', min: 1, max: 10000 },
  { value: '10000-20000', label: '10,000 - 20,000 DZD', min: 10000, max: 20000 },
  { value: '20000-40000', label: '20,000 - 40,000 DZD', min: 20000, max: 40000 },
  { value: '40000-plus', label: '40,000+ DZD', min: 40000, max: Infinity }
];

const FIELD_KEYWORDS = [
  {
    test: ['computer science', 'informatique', 'it', 'software'],
    keywords: [
      'react',
      'javascript',
      'frontend',
      'backend',
      'full stack',
      'web',
      'ui',
      'ux',
      'developer',
      'programming',
      'devops',
      'data',
      'sql',
      'python'
    ]
  },
  {
    test: ['data science', 'data', 'analytics', 'ai', 'machine learning'],
    keywords: [
      'data',
      'python',
      'sql',
      'pandas',
      'power bi',
      'dashboard',
      'analytics',
      'ai',
      'machine learning'
    ]
  },
  {
    test: ['accounting', 'finance'],
    keywords: ['accounting', 'finance', 'excel', 'reporting', 'invoice', 'budget']
  },
  {
    test: ['marketing', 'communication'],
    keywords: ['marketing', 'content', 'communication', 'analytics', 'brand', 'social']
  },
  {
    test: ['law', 'legal'],
    keywords: ['law', 'legal', 'research', 'documentation', 'contract']
  },
  {
    test: ['medicine', 'medical', 'clinical'],
    keywords: ['medicine', 'medical', 'clinical', 'patient', 'observation', 'health']
  }
];

const COMMON_WORDS = new Set([
  'and',
  'the',
  'with',
  'from',
  'that',
  'this',
  'your',
  'student',
  'university',
  'internship',
  'stage',
  'work',
  'experience',
  'education'
]);

function cleanText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitKeywords(value) {
  const source = Array.isArray(value) ? value.join(',') : String(value || '');

  return source
    .split(/[,;|/\n]+/)
    .map((item) => cleanText(item))
    .filter(Boolean);
}

function includesTerm(text, term) {
  const safeTerm = cleanText(term);
  if (!safeTerm) return false;
  return text.includes(safeTerm);
}

function getOfferSalaryText(offer) {
  return String(
    offer.salary ||
      offer.stipend ||
      offer.remuneration ||
      offer.pay ||
      offer.compensation ||
      ''
  ).trim();
}

function getSalaryAmount(offer) {
  const raw = getOfferSalaryText(offer);
  const normalized = cleanText(raw);

  if (!normalized) return null;

  if (
    normalized === '0' ||
    normalized === '0 da' ||
    normalized === '0 dzd' ||
    normalized.includes('unpaid') ||
    normalized.includes('non paid') ||
    normalized.includes('not paid') ||
    normalized.includes('without salary') ||
    normalized.includes('no salary')
  ) {
    return 0;
  }

  const kMatch = normalized.match(/(\d+(?:[.,]\d+)?)\s*k/);

  if (kMatch) {
    return Math.round(Number(kMatch[1].replace(',', '.')) * 1000);
  }

  const numberMatch = raw.replace(/\s/g, '').match(/\d[\d.,]*/);

  if (!numberMatch) return null;

  const digitsOnly = numberMatch[0].replace(/[^\d]/g, '');
  const value = Number(digitsOnly);

  return Number.isFinite(value) ? value : null;
}

function formatSalary(offer) {
  if (offer.salaryAmount === 0) return 'Unpaid';
  if (offer.salary) return offer.salary;
  return 'Not specified';
}

function matchesSalaryRange(offer, salaryFilter) {
  if (salaryFilter === ALL) return true;

  const amount = offer.salaryAmount;

  if (salaryFilter === 'unpaid') {
    return amount === 0 || amount === null;
  }

  if (amount === null || amount === 0) return false;

  const selectedRange = SALARY_FILTERS.find((item) => item.value === salaryFilter);

  if (!selectedRange) return true;

  return amount >= selectedRange.min && amount <= selectedRange.max;
}

function getOfferSearchText(offer) {
  return cleanText(
    [
      offer.title,
      offer.company,
      offer.location,
      offer.wilaya,
      offer.speciality,
      offer.specialty,
      offer.internshipType,
      offer.internship_type,
      offer.workMode,
      offer.work_mode,
      Array.isArray(offer.skills) ? offer.skills.join(' ') : '',
      offer.description,
      offer.companyDescription,
      offer.website
    ].join(' ')
  );
}

function getRelatedFieldKeywords(speciality) {
  const normalized = cleanText(speciality);

  const matchedGroup = FIELD_KEYWORDS.find((group) =>
    group.test.some((term) => normalized.includes(term))
  );

  return matchedGroup ? matchedGroup.keywords : splitKeywords(speciality);
}

function getExperienceKeywords(profile) {
  return cleanText([profile.education, profile.cvName].join(' '))
    .split(' ')
    .map((word) => word.trim())
    .filter((word) => word.length >= 4 && !COMMON_WORDS.has(word));
}

function buildStudentSignals(profile) {
  return {
    speciality: profile.speciality || '',
    wilaya: profile.wilaya || '',
    skills: splitKeywords(profile.skills),
    relatedFieldKeywords: getRelatedFieldKeywords(profile.speciality),
    experienceKeywords: getExperienceKeywords(profile),
    hasCv: Boolean(profile.cvName),
    hasLinks: Boolean(profile.github || profile.portfolio)
  };
}

function scoreOfferForStudent(offer, student) {
  const offerText = getOfferSearchText(offer);
  let score = 0;
  const reasons = [];

  const sameSpeciality =
    student.speciality &&
    cleanText(offer.speciality) &&
    (cleanText(offer.speciality) === cleanText(student.speciality) ||
      cleanText(offer.speciality).includes(cleanText(student.speciality)) ||
      cleanText(student.speciality).includes(cleanText(offer.speciality)));

  if (sameSpeciality) {
    score += 35;
    reasons.push(`Same speciality: ${student.speciality}`);
  } else {
    const relatedHits = student.relatedFieldKeywords.filter((keyword) =>
      includesTerm(offerText, keyword)
    );

    if (relatedHits.length > 0) {
      score += Math.min(24, 10 + relatedHits.length * 4);
      reasons.push(`Related to your field: ${relatedHits.slice(0, 3).join(', ')}`);
    }
  }

  const offerSkills = splitKeywords(offer.skills);

  const matchedSkills = offerSkills.filter((skill) =>
    student.skills.some(
      (studentSkill) =>
        includesTerm(skill, studentSkill) ||
        includesTerm(studentSkill, skill) ||
        includesTerm(offerText, studentSkill)
    )
  );

  if (offerSkills.length > 0 && matchedSkills.length > 0) {
    const skillScore = Math.round((matchedSkills.length / offerSkills.length) * 35);
    score += Math.min(35, Math.max(12, skillScore));
    reasons.push(`Skill match: ${matchedSkills.slice(0, 4).join(', ')}`);
  } else if (student.skills.length > 0) {
    const profileSkillHits = student.skills.filter((skill) => includesTerm(offerText, skill));

    if (profileSkillHits.length > 0) {
      score += Math.min(22, 8 + profileSkillHits.length * 4);
      reasons.push(`Uses your skills: ${profileSkillHits.slice(0, 4).join(', ')}`);
    }
  }

  const experienceHits = student.experienceKeywords.filter((keyword) =>
    includesTerm(offerText, keyword)
  );

  if (experienceHits.length > 0) {
    score += Math.min(14, experienceHits.length * 4);
    reasons.push(`Experience/CV keywords: ${experienceHits.slice(0, 3).join(', ')}`);
  }

  if (student.wilaya && includesTerm(cleanText(offer.location), student.wilaya)) {
    score += 8;
    reasons.push(`Location matches ${student.wilaya}`);
  }

  if (student.hasCv) score += 4;
  if (student.hasLinks) score += 4;

  const missingSkills = offerSkills.filter((skill) => !matchedSkills.includes(skill));

  return {
    score: Math.max(0, Math.min(100, score)),
    reasons:
      reasons.length > 0
        ? reasons
        : ['Complete your profile to improve this recommendation.'],
    matchedSkills,
    missingSkills
  };
}

function normalizeWorkMode(offer) {
  const raw = String(
    offer.work_mode || offer.workMode || offer.mode || offer.work_type || offer.type || ''
  ).toLowerCase();

  if (raw.includes('remote') || raw.includes('home') || raw.includes('distance')) {
    return 'Remote';
  }

  if (
    raw.includes('on-site') ||
    raw.includes('onsite') ||
    raw.includes('company') ||
    raw.includes('office')
  ) {
    return 'On-site';
  }

  if (raw.includes('hybrid')) {
    return 'Hybrid';
  }

  return 'Not specified';
}

function normalizeOffer(offer) {
  const tech = Array.isArray(offer.tech)
    ? offer.tech
    : Array.isArray(offer.skills)
    ? offer.skills
    : splitKeywords(offer.tech || offer.skills || '').map((skill) =>
        skill.replace(/\b\w/g, (char) => char.toUpperCase())
      );

  return {
    ...offer,
    title: offer.title || 'Untitled Offer',
    company: getCompanyName(offer),
    location: offer.wilaya || offer.location || 'Not specified',
    date: offer.created_at ? new Date(offer.created_at).toLocaleDateString() : 'Not specified',
    speciality: offer.speciality || offer.specialty || offer.field || 'General',
    internshipType: offer.internship_type || offer.internshipType || offer.type || 'Not specified',
    workMode: normalizeWorkMode(offer),
    skills: tech,
    saved: Boolean(offer.saved),
    applied: Boolean(offer.applied),
    applicationStatus: offer.applicationStatus || null,
    status: offer.status || 'open',
    companyDescription: offer.companyDescription || offer.company?.description || '',
    description: offer.description || '',
    deadline: offer.deadline || '',
    salary: getOfferSalaryText(offer) || 'Not specified',
    salaryAmount: getSalaryAmount(offer),
    website: offer.website || offer.company?.website || ''
  };
}

export default function Offers() {
  const [offers, setOffers] = useState([]);

  const [profileData, setProfileData] = useState(() => getProfile());
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedOfferId, setSelectedOfferId] = useState(null);

  const [mainSearch, setMainSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState(ALL);
  const [companyFilter, setCompanyFilter] = useState('');
  const [fieldFilter, setFieldFilter] = useState(ALL);
  const [typeFilter, setTypeFilter] = useState(ALL);
  const [modeFilter, setModeFilter] = useState(ALL);
  const [salaryFilter, setSalaryFilter] = useState(ALL);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [offersData, profile] = await Promise.all([
          getOffers(),
          getProfile()
        ]);
        setOffers(offersData);
        setProfileData(profile.student_profile || profile);
      } catch (error) {
        console.error("Failed to fetch offers", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const normalizedOffers = useMemo(() => {
    return offers.map(normalizeOffer);
  }, [offers]);

  const studentSignals = useMemo(() => {
    return buildStudentSignals(profileData || {});
  }, [profileData]);

  const fields = useMemo(() => {
    const allFields = normalizedOffers.map((o) => o.speciality).filter(Boolean);
    return Array.from(new Set(allFields)).sort();
  }, [normalizedOffers]);

  const internshipTypes = useMemo(() => {
    const allTypes = normalizedOffers.map((o) => o.internshipType).filter(Boolean);
    return Array.from(new Set(allTypes)).sort();
  }, [normalizedOffers]);

  const workModes = useMemo(() => {
    const allModes = normalizedOffers.map((o) => o.workMode).filter(Boolean);
    return Array.from(new Set(allModes)).sort();
  }, [normalizedOffers]);

  const locations = useMemo(() => {
    const allLocs = normalizedOffers.map((o) => o.location).filter(Boolean);
    return Array.from(new Set(allLocs)).sort();
  }, [normalizedOffers]);

  const filteredOffers = useMemo(() => {
    const searchValue = cleanText(mainSearch);
    const companyValue = cleanText(companyFilter);

    return normalizedOffers.filter((offer) => {
      const haystack = getOfferSearchText(offer);

      const matchesSearch = !searchValue || haystack.includes(searchValue);

      const matchesLocation =
        locationFilter === ALL ||
        cleanText(offer.location) === cleanText(locationFilter);

      const matchesCompany =
        !companyValue || cleanText(offer.company).includes(companyValue);

      const matchesField = 
        fieldFilter === ALL || 
        cleanText(offer.speciality) === cleanText(fieldFilter);

      const matchesType = 
        typeFilter === ALL || 
        cleanText(offer.internshipType) === cleanText(typeFilter);

      const matchesMode = 
        modeFilter === ALL || 
        cleanText(offer.workMode) === cleanText(modeFilter);

      const matchesSalary = matchesSalaryRange(offer, salaryFilter);

      return (
        matchesSearch &&
        matchesLocation &&
        matchesCompany &&
        matchesField &&
        matchesType &&
        matchesMode &&
        matchesSalary
      );
    });
  }, [
    normalizedOffers,
    mainSearch,
    locationFilter,
    companyFilter,
    fieldFilter,
    typeFilter,
    modeFilter,
    salaryFilter
  ]);

  const recommendedOffers = useMemo(() => {
    return filteredOffers
      .map((offer) => ({
        ...offer,
        match: scoreOfferForStudent(offer, studentSignals)
      }))
      .sort((a, b) => {
        if (b.match.score !== a.match.score) return b.match.score - a.match.score;
        return String(a.title).localeCompare(String(b.title));
      });
  }, [filteredOffers, studentSignals]);

  const selectedOffer = useMemo(() => {
    return (
      recommendedOffers.find((offer) => offer.id === selectedOfferId) ||
      normalizedOffers
        .map((offer) => ({
          ...offer,
          match: scoreOfferForStudent(offer, studentSignals)
        }))
        .find((offer) => offer.id === selectedOfferId) ||
      null
    );
  }, [recommendedOffers, normalizedOffers, selectedOfferId, studentSignals]);

  const hasActiveFilters =
    mainSearch.trim() !== '' ||
    locationFilter !== ALL ||
    companyFilter.trim() !== '' ||
    fieldFilter !== ALL ||
    typeFilter !== ALL ||
    modeFilter !== ALL ||
    salaryFilter !== ALL;


  function resetFilters() {
    setMainSearch('');
    setLocationFilter(ALL);
    setCompanyFilter('');
    setFieldFilter(ALL);
    setTypeFilter(ALL);
    setModeFilter(ALL);
    setSalaryFilter(ALL);
  }

  async function toggleSave(id) {
    const current = recommendedOffers.find((offer) => offer.id === id);
    if (!current) return;

    try {
      if (current.saved) {
        await unsaveOffer(id);
      } else {
        await saveOffer(id);
      }
      const data = await getOffers();
      setOffers(data);
    } catch (error) {
      console.error("Toggle save failed", error);
    }
  }

  async function applyNow(id) {
    const current = recommendedOffers.find((offer) => offer.id === id);
    if (!current || current.applied) return;

    try {
      await applyToOffer(id);
      const data = await getOffers();
      setOffers(data);
    } catch (error) {
      console.error("Application failed", error);
    }
  }

  return (
    <div className="sp-page">
      <Sidebar />

      <main className="sp-main">
        <Topbar />

        <div className="sp-title">
          <h1>Internship Offers</h1>
          <p>
            Browse opportunities recommended from your speciality, skills, experience,
            and CV profile.
          </p>
        </div>

        <div className="offers-search-filter-row">
          <div className="offers-search-field">
            <Search size={20} className="offers-search-icon" />
            <input
              type="text"
              value={mainSearch}
              onChange={(e) => setMainSearch(e.target.value)}
              placeholder="Search by title, company, speciality, skills, website, or deadline..."
            />
          </div>

          <button
            type="button"
            className="offers-filter-toggle-btn"
            onClick={() => setShowFilters((prev) => !prev)}
          >
            {showFilters ? 'Hide Filters' : 'Open Filters'}
          </button>
        </div>

        {showFilters && (
          <div className="offers-filters-panel">
            <SearchFilterBar
              filters={[
                {
                  key: 'location',
                  label: 'Wilaya',
                  type: 'select',
                  value: locationFilter,
                  onChange: setLocationFilter,
                  options: [
                    { value: ALL, label: 'All wilayas' },
                    ...ALGERIAN_WILAYAS.map((w) => ({
                      value: w.name,
                      label: `${w.code} - ${w.name}`
                    }))
                  ]
                },
                {
                  key: 'speciality',
                  label: 'Speciality',
                  type: 'select',
                  value: fieldFilter,
                  onChange: setFieldFilter,
                  options: [
                    { value: ALL, label: 'All specialities' },
                    ...fields.map((item) => ({ value: item, label: item }))
                  ]
                },
                {
                  key: 'type',
                  label: 'Internship Type',
                  type: 'select',
                  value: typeFilter,
                  onChange: setTypeFilter,
                  options: [
                    { value: ALL, label: 'All internship types' },
                    ...internshipTypes.map((item) => ({ value: item, label: item }))
                  ]
                },
                {
                  key: 'mode',
                  label: 'Work Mode',
                  type: 'select',
                  value: modeFilter,
                  onChange: setModeFilter,
                  options: [
                    { value: ALL, label: 'All work modes' },
                    ...workModes.map((item) => ({ value: item, label: item }))
                  ]
                },
                {
                  key: 'salary',
                  label: 'Salary',
                  type: 'select',
                  value: salaryFilter,
                  onChange: setSalaryFilter,
                  options: SALARY_FILTERS.map((item) => ({
                    value: item.value,
                    label: item.label
                  }))
                }
              ]}
              onReset={resetFilters}
            />
          </div>
        )}

        <div className="offers-summary-row">
          <p className="offers-count" style={{ margin: 0 }}>
            {recommendedOffers.length} offer
            {recommendedOffers.length !== 1 ? 's' : ''} found · recommended first
          </p>

          {hasActiveFilters ? (
            <button className="sp-btn-secondary" onClick={resetFilters} type="button">
              Clear Filters
            </button>
          ) : null}
        </div>

        {loading ? (
          <LoadingBlock label="Loading internship offers..." />
        ) : (
          <div className="offers-list">
            {recommendedOffers.length > 0 ? (
              recommendedOffers.map((offer) => (
                <article
                  className="sp-card sp-hover offers-card"
                  key={offer.id}
                  onClick={() => setSelectedOfferId(offer.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="offers-card-left">
                    <div className="offers-card-title">
                      <h3>{offer.title}</h3>

                      <StatusBadge
                        status={
                          offer.applicationStatus || 'open'
                        }
                      />

                      <span
                        className={`offers-match-badge ${
                          offer.match.score >= 70 ? 'strong' : ''
                        }`}
                      >
                        {offer.match.score}% match
                      </span>
                    </div>

                    <p>{getCompanyName(offer)}</p>

                    <div className="offers-meta">
                      <span>📍 {offer.location}</span>
                      <span>📅 {offer.date}</span>
                      <span>💼 {offer.internshipType}</span>
                      <span>🎓 {offer.speciality}</span>
                      {offer.workMode ? <span>🏠 {offer.workMode}</span> : null}
                      {offer.deadline ? <span>⏳ {offer.deadline}</span> : null}
                      <span>💰 {formatSalary(offer)}</span>
                    </div>

                    {offer.website ? (
                      <div style={{ marginTop: '10px', marginBottom: '6px' }}>
                        <a
                          href={offer.website}
                          target="_blank"
                          rel="noreferrer"
                          className="sp-btn-secondary"
                          style={{
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center'
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          Visit Company Website
                        </a>
                      </div>
                    ) : null}

                    <div className="offers-skills">
                      {offer.skills.map((skill) => (
                        <span className="sp-pill offers-skill" key={skill}>
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="offers-match-panel">
                      <strong>Why recommended:</strong>
                      <span>{offer.match.reasons.slice(0, 2).join(' • ')}</span>

                      {offer.match.missingSkills.length > 0 ? (
                        <small>
                          Build next: {offer.match.missingSkills.slice(0, 3).join(', ')}
                        </small>
                      ) : null}
                    </div>
                  </div>

                  <div
                    className="offers-card-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="sp-btn-secondary"
                      onClick={() => toggleSave(offer.id)}
                      type="button"
                    >
                      {offer.saved ? 'Unsave' : 'Save'}
                    </button>

                    <button
                      className="sp-btn-primary"
                      onClick={() => applyNow(offer.id)}
                      disabled={offer.applied}
                      type="button"
                    >
                      {offer.applied ? 'Applied' : 'Apply Now'}
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <EmptyState
                title="No offers match your current search or filters"
                description="Try changing the keyword or adjusting the selected filters."
                action={
                  <button className="sp-btn-secondary" onClick={resetFilters} type="button">
                    Clear filters
                  </button>
                }
              />
            )}
          </div>
        )}

        {selectedOffer && (
          <div
            className="offers-modal-overlay"
            onClick={() => setSelectedOfferId(null)}
          >
            <div className="offers-modal" onClick={(e) => e.stopPropagation()}>
              <div className="offers-modal-header">
                <div>
                  <p className="offers-modal-subtitle">Offer Details</p>
                  <h2 className="offers-modal-title">{selectedOffer.title}</h2>
                  <p className="offers-modal-company">{selectedOffer.company}</p>
                </div>

                <button
                  className="sp-btn-secondary offers-modal-close-btn"
                  onClick={() => setSelectedOfferId(null)}
                  type="button"
                >
                  Close
                </button>
              </div>

              <div className="offers-modal-grid">
                <div className="offers-detail-card">
                  <h4 className="offers-detail-label">Location</h4>
                  <p className="offers-detail-value">{selectedOffer.location}</p>
                </div>

                <div className="offers-detail-card">
                  <h4 className="offers-detail-label">Internship Type</h4>
                  <p className="offers-detail-value">{selectedOffer.internshipType}</p>
                </div>

                <div className="offers-detail-card">
                  <h4 className="offers-detail-label">Speciality</h4>
                  <p className="offers-detail-value">{selectedOffer.speciality}</p>
                </div>

                <div className="offers-detail-card">
                  <h4 className="offers-detail-label">Work Mode</h4>
                  <p className="offers-detail-value">
                    {selectedOffer.workMode || 'Not specified'}
                  </p>
                </div>

                <div className="offers-detail-card">
                  <h4 className="offers-detail-label">Date</h4>
                  <p className="offers-detail-value">{selectedOffer.date}</p>
                </div>

                <div className="offers-detail-card">
                  <h4 className="offers-detail-label">Deadline</h4>
                  <p className="offers-detail-value">
                    {selectedOffer.deadline || 'Not specified'}
                  </p>
                </div>

                <div className="offers-detail-card">
                  <h4 className="offers-detail-label">Website</h4>
                  <p className="offers-detail-value">
                    {selectedOffer.website ? (
                      <a
                        href={selectedOffer.website}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {selectedOffer.website}
                      </a>
                    ) : (
                      'Not specified'
                    )}
                  </p>
                </div>

                <div className="offers-detail-card">
                  <h4 className="offers-detail-label">Status</h4>
                  <StatusBadge
                    status={
                      selectedOffer.applied
                        ? 'pending'
                        : selectedOffer.saved
                        ? 'saved'
                        : selectedOffer.status
                    }
                  />
                </div>

                <div className="offers-detail-card">
                  <h4 className="offers-detail-label">Profile Match</h4>
                  <p className="offers-detail-value">{selectedOffer.match.score}% match</p>
                </div>
              </div>

              <div className="offers-modal-section">
                <h3 className="offers-modal-section-title">Why this is recommended</h3>

                <ul className="offers-match-reasons">
                  {selectedOffer.match.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>

                {selectedOffer.match.missingSkills.length > 0 ? (
                  <p className="offers-modal-section-text offers-build-next">
                    Skills to improve for this offer:{' '}
                    {selectedOffer.match.missingSkills.join(', ')}
                  </p>
                ) : null}
              </div>

              <div className="offers-modal-section">
                <h3 className="offers-modal-section-title">About the Company</h3>
                <p className="offers-modal-section-text">
                  {selectedOffer.companyDescription ||
                    `${selectedOffer.company} is offering an internship opportunity for students who want practical experience in ${selectedOffer.speciality}.`}
                </p>
              </div>

              <div className="offers-modal-section">
                <h3 className="offers-modal-section-title">Internship Description</h3>
                <p className="offers-modal-section-text">
                  {selectedOffer.description ||
                    `This internship is for the role of ${selectedOffer.title}. The student will work on real tasks and gain hands-on experience.`}
                </p>
              </div>

              <div className="offers-modal-section">
                <h3 className="offers-modal-section-title">Required Skills</h3>

                <div className="offers-skills">
                  {selectedOffer.skills.length > 0 ? (
                    selectedOffer.skills.map((skill) => (
                      <span className="sp-pill offers-skill" key={skill}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="offers-modal-section-text">No skills specified.</p>
                  )}
                </div>
              </div>

              <div
                className="offers-modal-actions"
                onClick={(e) => e.stopPropagation()}
              >
                {selectedOffer.website ? (
                  <a
                    href={selectedOffer.website}
                    target="_blank"
                    rel="noreferrer"
                    className="sp-btn-secondary"
                    style={{ textDecoration: 'none' }}
                  >
                    Visit Company Website
                  </a>
                ) : null}

                <button
                  className="sp-btn-secondary"
                  onClick={() => toggleSave(selectedOffer.id)}
                  type="button"
                >
                  {selectedOffer.saved ? 'Unsave' : 'Save'}
                </button>

                <button
                  className="sp-btn-primary"
                  onClick={() => applyNow(selectedOffer.id)}
                  disabled={selectedOffer.applied}
                  type="button"
                >
                  {selectedOffer.applied ? 'Applied' : 'Apply Now'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
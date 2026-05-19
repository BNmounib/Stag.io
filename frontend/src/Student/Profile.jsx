import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import "./Layout.css";
import "./Profile.css";
import { getProfile, updateProfile } from "../api/student";


const UNIVERSAL_SKILLS = [
  "Communication",
  "Teamwork",
  "Problem Solving",
  "Research",
  "Report Writing",
  "Microsoft Office",
  "Microsoft Excel",
  "Presentation",
  "Data Entry",
  "Time Management",
  "Critical Thinking",
  "Customer Service",
  "Project Management",
  "Documentation"
];

const SPECIALITY_SKILLS = {
  "computer science": ["React", "JavaScript", "Python", "Java", "SQL", "Git", "Web Development", "UI Design", "Database Design"],
  informatique: ["React", "JavaScript", "Python", "Java", "SQL", "Git", "Web Development", "Database Design"],
  finance: ["Accounting", "Financial Analysis", "Excel", "Budgeting", "Reporting", "Invoicing", "Audit"],
  accounting: ["Accounting", "Bookkeeping", "Excel", "Tax Reporting", "Financial Statements"],
  marketing: ["Digital Marketing", "Content Creation", "Social Media", "Market Research", "Branding", "Canva"],
  law: ["Legal Research", "Contract Drafting", "Legal Writing", "Case Analysis", "Administrative Law"],
  droit: ["Legal Research", "Contract Drafting", "Legal Writing", "Case Analysis", "Administrative Law"],
  medicine: ["Clinical Observation", "Patient Care", "Medical Records", "Health Communication", "First Aid"],
  medical: ["Clinical Observation", "Patient Care", "Medical Records", "Health Communication", "First Aid"],
  engineering: ["AutoCAD", "Technical Drawing", "Quality Control", "Maintenance", "Project Planning"],
  biology: ["Laboratory Skills", "Sample Analysis", "Scientific Reporting", "Research Methods"],
  chemistry: ["Laboratory Safety", "Chemical Analysis", "Quality Control", "Scientific Reporting"],
  management: ["Planning", "Coordination", "Reporting", "Excel", "Team Management"],
  architecture: ["AutoCAD", "Sketching", "3D Modeling", "Site Analysis", "Design Presentation"]
};

const normalizeSkills = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  return String(value || "")
    .split(/,|\n/)
    .map((item) => item.trim())
    .filter(Boolean);
};

const uniqueSkills = (skills) => {
  const seen = new Set();
  return normalizeSkills(skills).filter((skill) => {
    const key = skill.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const getSkillSuggestions = (speciality) => {
  const normalizedSpeciality = String(speciality || "").toLowerCase();
  const matchedKey = Object.keys(SPECIALITY_SKILLS).find((key) =>
    normalizedSpeciality.includes(key)
  );
  const specialitySuggestions = matchedKey ? SPECIALITY_SKILLS[matchedKey] : [];

  return Array.from(new Set([...specialitySuggestions, ...UNIVERSAL_SKILLS]));
};


const WILAYAS = [
  "01 - Adrar", "02 - Chlef", "03 - Laghouat", "04 - Oum El Bouaghi", "05 - Batna",
  "06 - Béjaïa", "07 - Biskra", "08 - Béchar", "09 - Blida", "10 - Bouira",
  "11 - Tamanrasset", "12 - Tébessa", "13 - Tlemcen", "14 - Tiaret", "15 - Tizi Ouzou",
  "16 - Alger", "17 - Djelfa", "18 - Jijel", "19 - Sétif", "20 - Saïda",
  "21 - Skikda", "22 - Sidi Bel Abbès", "23 - Annaba", "24 - Guelma", "25 - Constantine",
  "26 - Médéa", "27 - Mostaganem", "28 - M’Sila", "29 - Mascara", "30 - Ouargla",
  "31 - Oran", "32 - El Bayadh", "33 - Illizi", "34 - Bordj Bou Arréridj", "35 - Boumerdès",
  "36 - El Tarf", "37 - Tindouf", "38 - Tissemsilt", "39 - El Oued", "40 - Khenchela",
  "41 - Souk Ahras", "42 - Tipaza", "43 - Mila", "44 - Aïn Defla", "45 - Naâma",
  "46 - Aïn Témouchent", "47 - Ghardaïa", "48 - Relizane", "49 - Timimoun",
  "50 - Bordj Badji Mokhtar", "51 - Ouled Djellal", "52 - Béni Abbès", "53 - In Salah",
  "54 - In Guezzam", "55 - Touggourt", "56 - Djanet", "57 - El M’Ghair", "58 - El Meniaa"
];

const NATIONALITIES = [
  "Algerian", "Tunisian", "Moroccan", "Egyptian", "French", "American", "Canadian",
  "British", "German", "Spanish", "Italian", "Turkish", "Other"
];

const UNIVERSITIES = [
  "Université Ferhat Abbas Sétif 1",
  "Université Mohamed Lamine Debaghine Sétif 2",
  "Université Constantine 1 Frères Mentouri",
  "Université Constantine 2 Abdelhamid Mehri",
  "Université d’Alger 1 Benyoucef Benkhedda",
  "Université d’Alger 2 Abou El Kacem Saâdallah",
  "Université d’Alger 3",
  "Université Oran 1 Ahmed Ben Bella",
  "Université Oran 2 Mohamed Ben Ahmed",
  "Université Abou Bekr Belkaïd Tlemcen",
  "Université de Batna 2",
  "Université de Béjaïa",
  "Université Mouloud Mammeri Tizi Ouzou",
  "Université Badji Mokhtar Annaba",
  "Université Mohamed Khider Biskra",
  "Université Kasdi Merbah Ouargla",
  "Université Amar Telidji Laghouat",
  "Other"
];

const LEVELS = [
  "L1", "L2", "L3", "M1", "M2", "Engineer", "Doctorate"
];

const SearchableSelect = ({ label, placeholder, options, value, onChange, name }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setSearch("");
  }, [value]);

  const filteredOptions = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return options;
    return options.filter(opt => opt.toLowerCase().includes(q));
  }, [options, search]);

  return (
    <div className="profile-field searchable-select-container" style={{ position: 'relative' }}>
      <label>{label}</label>
      <div className="searchable-select-input-wrapper">
        <input
          type="text"
          placeholder={placeholder}
          value={isOpen ? search : (value || "")}
          onChange={(e) => {
            setSearch(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => {
            setSearch("");
            setIsOpen(true);
          }}
          onBlur={() => {
            setTimeout(() => setIsOpen(false), 200);
          }}
        />
        <span className="searchable-arrow" style={{ position: 'absolute', right: '18px', top: '48px', color: '#6b7f6b', pointerEvents: 'none', fontSize: '12px' }}>
          ▼
        </span>
      </div>
      {isOpen && (
        <div className="searchable-select-dropdown">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt) => (
              <div
                key={opt}
                className="searchable-select-option"
                onMouseDown={() => {
                  onChange({ target: { name, value: opt } });
                  setSearch("");
                  setIsOpen(false);
                }}
              >
                {opt}
              </div>
            ))
          ) : (
            <div className="searchable-select-no-options">No matches found</div>
          )}
        </div>
      )}
    </div>
  );
};

const TagSelectorField = ({ label, placeholder, list = [], suggestions = [], onAdd, onRemove }) => {
  const [input, setInput] = useState("");

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const val = input.trim();
      if (val) {
        onAdd(val);
        setInput("");
      }
    }
    if (e.key === "Backspace" && !input && list.length > 0) {
      onRemove(list[list.length - 1]);
    }
  };

  return (
    <div className="profile-field tag-selector-field">
      <label>{label}</label>
      <div className="profile-tags-input">
        {list.map((tag) => (
          <span className="profile-skill-tag" key={tag}>
            {tag}
            <button type="button" onClick={() => onRemove(tag)}>
              ×
            </button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
        />
      </div>
      {suggestions && suggestions.length > 0 && (
        <div className="profile-skill-suggestions" style={{ marginTop: '10px' }}>
          {suggestions.map((suggestion) => {
            const isAdded = list.some(item => item.toLowerCase() === suggestion.toLowerCase());
            return (
              <button
                key={suggestion}
                type="button"
                onClick={() => onAdd(suggestion)}
                disabled={isAdded}
              >
                + {suggestion}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};


export default function Profile() {
  const navigate = useNavigate();
  const [skillInput, setSkillInput] = useState("");
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profile = await getProfile();
        // Since backend now returns flat object
        const skillsList = uniqueSkills(profile.skillsList || profile.skills);
        const languagesList = normalizeSkills(profile.languagesList || profile.languages);
        const strengthsList = normalizeSkills(profile.strengthsList || profile.strengths);
        const availabilityList = normalizeSkills(profile.availabilityList || profile.availability);

        setFormData({
          ...profile,
          fullName: profile.fullName || profile.full_name || "",
          skills: skillsList.join(", "),
          skillsList,
          experiences: Array.isArray(profile.experiences) ? profile.experiences : [],
          summary: profile.summary || "",
          languages: languagesList.join(", "),
          languagesList,
          strengths: strengthsList.join(", "),
          strengthsList,
          availability: availabilityList.join(", "),
          availabilityList,
          nationality: profile.nationality || "",
          level: profile.level || ""
        });
      } catch (error) {
        console.error("Failed to fetch profile", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const completionData = useMemo(() => {
    const checks = [
      {
        label: "Personal info",
        done: Boolean(formData.fullName && formData.email && formData.phone),
      },
      {
        label: "Location",
        done: Boolean(formData.wilaya && formData.address),
      },
      {
        label: "Academic track",
        done: Boolean(
          formData.speciality && formData.university && formData.education
        ),
      },
      {
        label: "Skills",
        done: uniqueSkills(formData.skillsList || formData.skills).length > 0,
      },
      {
        label: "Links",
        done: Boolean(formData.github && formData.portfolio),
      },
      {
        label: "Experience",
        done: Boolean(
          (formData.experiences || []).some(
            (item) => item.company || item.title
          )
        ),
      },
      {
        label: "Photo",
        done: Boolean(formData.photo),
      },
    ];

    return {
      completion: Math.round(
        (checks.filter((item) => item.done).length / checks.length) * 100
      ),
      checks,
    };
  }, [formData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };


  const currentSkills = uniqueSkills(formData.skillsList || formData.skills);
  const skillSuggestions = getSkillSuggestions(formData.speciality);

  const addSkill = (skill) => {
    const cleanSkill = String(skill || "").trim();
    if (!cleanSkill) return;

    setFormData((prev) => {
      const nextSkills = uniqueSkills([...(prev.skillsList || normalizeSkills(prev.skills)), cleanSkill]);
      return {
        ...prev,
        skillsList: nextSkills,
        skills: nextSkills.join(", ")
      };
    });

    setSkillInput("");
  };

  const removeSkill = (skillToRemove) => {
    setFormData((prev) => {
      const nextSkills = uniqueSkills(prev.skillsList || prev.skills).filter(
        (skill) => skill.toLowerCase() !== String(skillToRemove).toLowerCase()
      );

      return {
        ...prev,
        skillsList: nextSkills,
        skills: nextSkills.join(", ")
      };
    });
  };

  const addLanguage = (lang) => {
    const clean = String(lang || "").trim();
    if (!clean) return;
    setFormData((prev) => {
      const nextList = uniqueSkills([...(prev.languagesList || []), clean]);
      return {
        ...prev,
        languagesList: nextList,
        languages: nextList.join(", ")
      };
    });
  };

  const removeLanguage = (langToRemove) => {
    setFormData((prev) => {
      const nextList = (prev.languagesList || []).filter(
        (item) => item.toLowerCase() !== String(langToRemove).toLowerCase()
      );
      return {
        ...prev,
        languagesList: nextList,
        languages: nextList.join(", ")
      };
    });
  };

  const addStrength = (str) => {
    const clean = String(str || "").trim();
    if (!clean) return;
    setFormData((prev) => {
      const nextList = uniqueSkills([...(prev.strengthsList || []), clean]);
      return {
        ...prev,
        strengthsList: nextList,
        strengths: nextList.join(", ")
      };
    });
  };

  const removeStrength = (strToRemove) => {
    setFormData((prev) => {
      const nextList = (prev.strengthsList || []).filter(
        (item) => item.toLowerCase() !== String(strToRemove).toLowerCase()
      );
      return {
        ...prev,
        strengthsList: nextList,
        strengths: nextList.join(", ")
      };
    });
  };

  const addAvailability = (av) => {
    const clean = String(av || "").trim();
    if (!clean) return;
    setFormData((prev) => {
      const nextList = uniqueSkills([...(prev.availabilityList || []), clean]);
      return {
        ...prev,
        availabilityList: nextList,
        availability: nextList.join(", ")
      };
    });
  };

  const removeAvailability = (avToRemove) => {
    setFormData((prev) => {
      const nextList = (prev.availabilityList || []).filter(
        (item) => item.toLowerCase() !== String(avToRemove).toLowerCase()
      );
      return {
        ...prev,
        availabilityList: nextList,
        availability: nextList.join(", ")
      };
    });
  };

  const handleSkillKeyDown = (event) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addSkill(skillInput);
    }

    if (event.key === "Backspace" && !skillInput && currentSkills.length > 0) {
      removeSkill(currentSkills[currentSkills.length - 1]);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({ ...prev, photo: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setFormData((prev) => ({ ...prev, photo: null }));
  };
const addExperience = () => {
  setFormData((prev) => ({
    ...prev,
    experiences: [
      ...(prev.experiences || []),
      {
        id: Date.now(),
        from: "",
        to: "",
        company: "",
        title: "",
        description: "",
        diplomaName: "",
        diplomaData: "",
        diplomaType: ""
      }
    ]
  }));
};

const updateExperience = (id, field, value) => {
  setFormData((prev) => ({
    ...prev,
    experiences: (prev.experiences || []).map((item) =>
      item.id === id ? { ...item, [field]: value } : item
    )
  }));
};

const removeExperience = (id) => {
  setFormData((prev) => ({
    ...prev,
    experiences: (prev.experiences || []).filter((item) => item.id !== id)
  }));
};

const handleDiplomaChange = (id, e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    setFormData((prev) => ({
      ...prev,
      experiences: (prev.experiences || []).map((item) =>
        item.id === id
          ? {
              ...item,
              diplomaName: file.name,
              diplomaData: reader.result,
              diplomaType: file.type
            }
          : item
      )
    }));
  };

  reader.readAsDataURL(file);
};

const removeDiploma = (id) => {
  setFormData((prev) => ({
    ...prev,
    experiences: (prev.experiences || []).map((item) =>
      item.id === id
        ? {
            ...item,
            diplomaName: "",
            diplomaData: "",
            diplomaType: ""
          }
        : item
    )
  }));
};
  const buildProfilePayload = () => {
    const skillsList = uniqueSkills(formData.skillsList || formData.skills);
    const languagesList = normalizeSkills(formData.languagesList || formData.languages);
    const strengthsList = normalizeSkills(formData.strengthsList || formData.strengths);
    const availabilityList = normalizeSkills(formData.availabilityList || formData.availability);

    return {
      ...formData,
      skills: skillsList, // Send as array for backend casting
      languages: languagesList,
      strengths: strengthsList,
      availability: availabilityList,
      level: formData.level || null
    };
  };

  const saveChanges = async () => {
    try {
      const profileData = await updateProfile(buildProfilePayload());
      
      const skillsList = uniqueSkills(
        profileData.skillsList || 
        profileData.skills
      );
      const languagesList = normalizeSkills(
        profileData.languagesList ||
        profileData.languages
      );
      const strengthsList = normalizeSkills(
        profileData.strengthsList ||
        profileData.strengths
      );
      const availabilityList = normalizeSkills(
        profileData.availabilityList ||
        profileData.availability
      );
      
      setFormData({
        ...profileData,
        fullName: profileData.fullName || profileData.full_name || "",
        skills: skillsList.join(", "),
        skillsList,
        experiences: Array.isArray(profileData.experiences) ? profileData.experiences : [],
        summary: profileData.summary || "",
        languages: languagesList.join(", "),
        languagesList,
        strengths: strengthsList.join(", "),
        strengthsList,
        availability: availabilityList.join(", "),
        availabilityList,
        nationality: profileData.nationality || "",
        level: profileData.level || ""
      });

      window.dispatchEvent(new Event("stagio:profileUpdated"));
      alert("Profile updated successfully.");
    } catch (error) {
      console.error("Failed to update profile", error);
    }
  };

  const goPreview = () => {
    const payload = buildProfilePayload();
    navigate("/student/profile-preview", {
      state: {
        ...payload,
      },
    });
  };

  return (
    <div className="sp-page">
      <Sidebar />
      <main className="sp-main">
        <Topbar />

        <div className="sp-title">
          <h1>Edit Profile</h1>
          <p>Update your information, photo and professional links.</p>
        </div>

        <div className="profile-actions-row">
          <button
            className="sp-btn-primary"
            onClick={goPreview}
            type="button"
          >
            Preview
          </button>

          <button
            className="sp-btn-secondary"
            onClick={saveChanges}
            type="button"
          >
            Save changes
          </button>
        </div>

        <section className="sp-card profile-card">
          <div className="profile-top-summary">
            <div>
              <h3>Profile Completion</h3>
              <p>
                Complete your profile to increase your chances of being selected by companies.
              </p>
            </div>

            <div className="profile-completion-box">
              <span>Completion</span>
              <strong>{completionData.completion}%</strong>
            </div>
          </div>

          <div className="profile-grid">
            <div className="profile-column">
              <div className="profile-field">
                <label>Full Name</label>
                <input
                  name="fullName"
                  value={formData.fullName || ""}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="profile-field">
                <label>Email</label>
                <input
                  name="email"
                  value={formData.email || ""}
                  onChange={handleChange}
                  readOnly
                  placeholder="student@email.com"
                  style={{ backgroundColor: 'rgba(241, 245, 249, 0.5)', cursor: 'not-allowed' }}
                />
              </div>

              <SearchableSelect
                label="Wilaya"
                placeholder="Select a wilaya"
                options={WILAYAS}
                value={formData.wilaya}
                onChange={handleChange}
                name="wilaya"
              />

              <div className="profile-field">
                <label>Address</label>
                <input
                  name="address"
                  value={formData.address || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="profile-field">
                <label>Phone Number</label>
                <input
                  name="phone"
                  value={formData.phone || ""}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                />
              </div>

              <div className="profile-field">
                <label>Gender</label>
                <select
                  name="gender"
                  value={formData.gender || ""}
                  onChange={handleChange}
                >
                  <option value="" disabled hidden>Select your gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div className="profile-field">
                <label>Date of Birth</label>
                <input
                  type="date"
                  name="birthDate"
                  value={formData.birthDate || ""}
                  onChange={handleChange}
                />
              </div>

              <SearchableSelect
                label="Nationality"
                placeholder="Select your nationality"
                options={NATIONALITIES}
                value={formData.nationality || "Algerian"}
                onChange={handleChange}
                name="nationality"
              />

              <TagSelectorField
                label="Languages"
                placeholder="Type a language and press Enter"
                list={formData.languagesList || []}
                suggestions={["Arabic", "French", "English", "Spanish", "German", "Italian"]}
                onAdd={addLanguage}
                onRemove={removeLanguage}
              />

              <TagSelectorField
                label="Strengths"
                placeholder="Type a strength and press Enter"
                list={formData.strengthsList || []}
                suggestions={["Teamwork", "Communication", "Problem Solving", "Adaptability", "Leadership", "Time Management", "Critical Thinking", "Creativity", "Fast Learning"]}
                onAdd={addStrength}
                onRemove={removeStrength}
              />

              <TagSelectorField
                label="Availability"
                placeholder="Type availability and press Enter"
                list={formData.availabilityList || []}
                suggestions={["Available immediately", "Available for internship", "Full-time", "Part-time", "Remote", "On-site", "Hybrid", "Open to assignments"]}
                onAdd={addAvailability}
                onRemove={removeAvailability}
              />
            </div>

            <div className="profile-column">
              <SearchableSelect
                label="University"
                placeholder="Select your university"
                options={UNIVERSITIES}
                value={formData.university}
                onChange={handleChange}
                name="university"
              />

              <div className="profile-field">
                <label>Level</label>
                <select
                  name="level"
                  value={formData.level || ""}
                  onChange={handleChange}
                >
                  <option value="" disabled hidden>Select your level</option>
                  {LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>{lvl}</option>
                  ))}
                </select>
              </div>

              <div className="profile-field">
                <label>Speciality</label>
                <input
                  name="speciality"
                  value={formData.speciality || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="profile-field">
                <label>Education Summary / About You</label>
                <textarea
                  rows="4"
                  name="education"
                  value={formData.education || ""}
                  onChange={handleChange}
                  placeholder="Example: Student at Constantine 2 University, L3 Computer Science..."
                />
              </div>

              <div className="profile-field">
                <label>Summary (for CV Header)</label>
                <textarea
                  rows="3"
                  name="summary"
                  value={formData.summary || ""}
                  onChange={handleChange}
                  placeholder="A short professional summary for your CV top section."
                />
              </div>

<div className="profile-field profile-experience-block">
  <div className="profile-section-heading">
    <div>
      <label>Experience & Diplomas</label>
      <p>Add work experience, internship periods, and diploma/certificate files.</p>
    </div>

    <button className="sp-btn-secondary" type="button" onClick={addExperience}>
      Add Experience
    </button>
  </div>

  {(formData.experiences || []).length === 0 ? (
    <div className="profile-empty-experience">
      No experience added yet. Click “Add Experience” to create one.
    </div>
  ) : (
    <div className="profile-experience-list">
      {(formData.experiences || []).map((experience, index) => (
        <div className="profile-experience-card" key={experience.id}>
          <div className="profile-experience-card-header">
            <strong>Experience #{index + 1}</strong>

            <button
              className="profile-danger-btn"
              type="button"
              onClick={() => removeExperience(experience.id)}
            >
              Remove
            </button>
          </div>

          <div className="profile-period-grid">
            <div>
              <label>From</label>
              <input
                type="month"
                value={experience.from || ""}
                onChange={(e) =>
                  updateExperience(experience.id, "from", e.target.value)
                }
              />
            </div>

            <div>
              <label>To</label>
              <input
                type="month"
                value={experience.to || ""}
                onChange={(e) =>
                  updateExperience(experience.id, "to", e.target.value)
                }
              />
            </div>
          </div>

          <div className="profile-field">
            <label>Company / Organization</label>
            <input
              value={experience.company || ""}
              onChange={(e) =>
                updateExperience(experience.id, "company", e.target.value)
              }
              placeholder="Example: TechCorp"
            />
          </div>

          <div className="profile-field">
            <label>Role / Title</label>
            <input
              value={experience.title || ""}
              onChange={(e) =>
                updateExperience(experience.id, "title", e.target.value)
              }
              placeholder="Example: Frontend Developer Intern"
            />
          </div>

          <div className="profile-field">
            <label>Experience Description</label>
            <textarea
              rows="4"
              value={experience.description || ""}
              onChange={(e) =>
                updateExperience(experience.id, "description", e.target.value)
              }
              placeholder="Describe what you did, technologies used, missions, tasks..."
            />
          </div>

          <div className="profile-field">
            <label>Diploma / Certificate</label>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => handleDiplomaChange(experience.id, e)}
            />

            {experience.diplomaName ? (
              <div className="profile-diploma-row">
                <span>{experience.diplomaName}</span>

                {experience.diplomaData ? (
                  <a
                    href={experience.diplomaData}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View
                  </a>
                ) : null}

                <button
                  type="button"
                  className="profile-danger-btn"
                  onClick={() => removeDiploma(experience.id)}
                >
                  Remove file
                </button>
              </div>
            ) : (
              <small className="profile-help-text">
                Upload a diploma, certificate, or proof of experience.
              </small>
            )}
          </div>
        </div>
      ))}
    </div>
  )}
</div>

              <div className="profile-field profile-skills-field">
                <label>Skills / Competencies</label>

                <div className="profile-tags-input">
                  {currentSkills.map((skill) => (
                    <span className="profile-skill-tag" key={skill}>
                      {skill}
                      <button type="button" onClick={() => removeSkill(skill)}>
                        ×
                      </button>
                    </span>
                  ))}

                  <input
                    type="text"
                    value={skillInput}
                    onChange={(event) => setSkillInput(event.target.value)}
                    onKeyDown={handleSkillKeyDown}
                    placeholder="Type a skill and press Enter"
                  />
                </div>

                <p className="profile-field-help">
                  Add competencies related to your speciality. This works for all fields,
                  not only Computer Science.
                </p>

                <div className="profile-skill-suggestions">
                  {skillSuggestions.slice(0, 12).map((skill) => {
                    const isAdded = currentSkills.some(
                      (item) => item.toLowerCase() === skill.toLowerCase()
                    );

                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => addSkill(skill)}
                        disabled={isAdded}
                      >
                        + {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="profile-field">
                <label>GitHub</label>
                <input
                  name="github"
                  value={formData.github || ""}
                  onChange={handleChange}
                  placeholder="https://github.com/yourusername"
                />
              </div>

              <div className="profile-field">
                <label>Portfolio / Website</label>
                <input
                  name="portfolio"
                  value={formData.portfolio || ""}
                  onChange={handleChange}
                  placeholder="https://yourportfolio.com"
                />
              </div>



              <div className="profile-field">
                <label>Photo Preview</label>
                <div className="profile-photo-box">
                  {formData.photo ? (
                    <img src={formData.photo} alt="preview" />
                  ) : (
                    <span>No photo selected</span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <input type="file" accept="image/*" onChange={handlePhotoChange} />
                  <button
                    type="button"
                    className="sp-btn-secondary"
                    onClick={removePhoto}
                    disabled={!formData.photo}
                  >
                    Remove Photo
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
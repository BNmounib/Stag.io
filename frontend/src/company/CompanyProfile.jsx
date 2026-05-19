import React, { useEffect, useState } from 'react';
import CompanySidebar from './CompanySidebar';
import CompanyTopbar from './CompanyTopbar';
import { useCompany } from '../context/CompanyContext';
import './company.css';
import LoadingBlock from '../shared/LoadingBlock';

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

const formatWilaya = (wilaya) => `${wilaya.code} - ${wilaya.name}`;

const normalizeWilayaValue = (city) => {
  const value = String(city || '').trim();

  if (!value) return '';

  const exactMatch = ALGERIA_WILAYAS.find((wilaya) => formatWilaya(wilaya) === value);
  if (exactMatch) return formatWilaya(exactMatch);

  const nameMatch = ALGERIA_WILAYAS.find((wilaya) => wilaya.name === value);
  if (nameMatch) return formatWilaya(nameMatch);

  const codeMatch = ALGERIA_WILAYAS.find((wilaya) => wilaya.code === value);
  if (codeMatch) return formatWilaya(codeMatch);

  return '';
};

const compressLogoToBase64 = (
  file,
  maxWidth = 600,
  maxHeight = 600,
  quality = 0.72
) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No logo selected.'));
      return;
    }

    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file.'));
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new Image();

      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext('2d');

        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, width, height);
        context.drawImage(img, 0, 0, width, height);

        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);

        resolve(compressedBase64);
      };

      img.onerror = () => {
        reject(new Error('Failed to read the logo image.'));
      };

      img.src = event.target.result;
    };

    reader.onerror = () => {
      reject(new Error('Failed to read the selected file.'));
    };

    reader.readAsDataURL(file);
  });
};

export default function CompanyProfile() {
  const { company, updateCompany, loading } = useCompany();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    address: '',
    website: '',
    description: '',
    sector: '',
    logo: '',
    theme: 'light'
  });

  const [saving, setSaving] = useState(false);
  const [logoMessage, setLogoMessage] = useState('');
  const [logoError, setLogoError] = useState('');

  useEffect(() => {
    if (company) {
      setForm({
        name: company.name || '',
        email: company.email || '',
        phone: company.phone || '',
        city: normalizeWilayaValue(company.city),
        address: company.address || '',
        website: company.website || '',
        description: company.description || '',
        sector: company.sector || '',
        logo: company.logo || '',
        theme: company.theme || 'light'
      });
    }
  }, [company]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];

    setLogoError('');
    setLogoMessage('');

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setLogoError('Please select a valid image file.');
      e.target.value = '';
      return;
    }

    /*
      نخلي limit قبل الضغط 8MB.
      بعد الضغط الصورة تولي صغيرة بزاف، غالبًا أقل من 200KB.
    */
    if (file.size > 8 * 1024 * 1024) {
      setLogoError('Logo is too big. Please choose an image smaller than 8MB.');
      e.target.value = '';
      return;
    }

    try {
      setLogoMessage('Compressing logo...');

      const compressedLogo = await compressLogoToBase64(file);

      setForm((prev) => ({
        ...prev,
        logo: compressedLogo
      }));

      setLogoMessage('Logo compressed successfully. You can save your profile now.');
      setLogoError('');
    } catch (error) {
      setLogoError(error.message || 'Failed to compress logo.');
      setLogoMessage('');
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveLogo = () => {
    setForm((prev) => ({
      ...prev,
      logo: ''
    }));

    setLogoError('');
    setLogoMessage('Logo removed. Save changes to apply.');
  };

  const handleSave = async () => {
    setSaving(true);
    setLogoError('');

    try {
      await updateCompany(form);
      alert('Profile updated successfully!');
    } catch (error) {
      const backendMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Failed to update profile. Please try again.';

      setLogoError(backendMessage);
      alert(backendMessage);
    } finally {
      setSaving(false);
    }
  };

  const initials = form.name
    ? form.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'CP';

  if (loading) {
    return (
      <div className="company-page">
        <CompanySidebar />

        <main className="company-main">
          <CompanyTopbar />
          <LoadingBlock label="Loading profile..." />
        </main>
      </div>
    );
  }

  return (
    <div className="company-page">
      <CompanySidebar />

      <main className="company-main">
        <CompanyTopbar />

        <div className="company-profile-header">
          <div>
            <h1 className="company-section-title">Profile</h1>
            <p className="company-section-subtitle">
              Manage your company information and public presence
            </p>
          </div>

          <button
            className="company-btn"
            type="button"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div className="company-profile-layout">
          <div className="company-profile-form-column">
            <div className="company-card company-profile-card">
              <h3 className="company-profile-card-title">General Information</h3>

              <div className="company-form-grid">
                <div className="company-form-group">
                  <label>Company Name</label>

                  <input
                    className="company-input"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter company name"
                  />
                </div>

                <div className="company-form-group">
                  <label>Email</label>

                  <input
                    className="company-input"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter company email"
                  />
                </div>

                <div className="company-form-group">
                  <label>Phone Number</label>

                  <input
                    className="company-input"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter company phone"
                  />
                </div>

                <div className="company-form-group">
                  <label>City (Wilaya)</label>

                  <select
                    className="company-input"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                  >
                    <option value="" disabled>
                      Select Wilaya
                    </option>

                    {ALGERIA_WILAYAS.map((wilaya) => {
                      const label = formatWilaya(wilaya);

                      return (
                        <option key={wilaya.code} value={label}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="company-form-group">
                  <label>Sector / Industry</label>

                  <input
                    className="company-input"
                    name="sector"
                    value={form.sector}
                    onChange={handleChange}
                    placeholder="e.g. IT, Finance, Education"
                  />
                </div>

                <div className="company-form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Full Address</label>

                  <input
                    className="company-input"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter company address"
                  />
                </div>

                <div className="company-form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Website</label>

                  <input
                    className="company-input"
                    name="website"
                    type="url"
                    value={form.website}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>

                <div className="company-form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>About Company</label>

                  <textarea
                    className="company-textarea"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your company..."
                    rows={5}
                  />
                </div>

                <div className="company-form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Company Logo</label>

                  <div className="company-profile-upload-row">
                    <label className="company-profile-upload-btn">
                      Upload Logo

                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        onChange={handleLogoUpload}
                        style={{ display: 'none' }}
                      />
                    </label>

                    {form.logo ? (
                      <button
                        type="button"
                        className="company-btn-light"
                        onClick={handleRemoveLogo}
                      >
                        Remove Logo
                      </button>
                    ) : null}

                    {form.logo ? (
                      <span className="company-profile-upload-hint">
                        Logo uploaded and compressed
                      </span>
                    ) : (
                      <span className="company-profile-upload-hint">
                        PNG, JPG or WEBP. Large images will be compressed.
                      </span>
                    )}
                  </div>

                  {logoMessage ? (
                    <div className="company-profile-logo-message success">
                      {logoMessage}
                    </div>
                  ) : null}

                  {logoError ? (
                    <div className="company-profile-logo-message error">
                      {logoError}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          <div className="company-profile-preview-column">
            <div className="company-card company-profile-preview-card">
              <div className="company-profile-preview-top">
                <div>
                  <h2 className="company-profile-preview-heading">Live Preview</h2>

                  <p className="company-profile-preview-subheading">
                    This is how your company profile currently looks.
                  </p>
                </div>

                <span className="company-profile-preview-badge">Preview</span>
              </div>

              <div className="company-profile-preview-hero">
                <div className="company-profile-preview-avatar">
                  {form.logo ? (
                    <img src={form.logo} alt="Logo" />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>

                <div className="company-profile-preview-main">
                  <h3>{form.name || 'Company Name'}</h3>
                  <p>{form.city || 'Location'}</p>
                </div>
              </div>

              <div className="company-profile-preview-info">
                <div className="company-profile-preview-row">
                  <span className="company-profile-preview-label">✉ Email</span>
                  <span className="company-profile-preview-value">
                    {form.email || 'Not provided'}
                  </span>
                </div>

                <div className="company-profile-preview-row">
                  <span className="company-profile-preview-label">☎ Phone</span>
                  <span className="company-profile-preview-value">
                    {form.phone || 'Not provided'}
                  </span>
                </div>

                <div className="company-profile-preview-row">
                  <span className="company-profile-preview-label">🌐 Website</span>
                  <span className="company-profile-preview-value">
                    {form.website || 'Not provided'}
                  </span>
                </div>
              </div>

              <div className="company-profile-preview-about">
                <h4>About</h4>

                <p>
                  {form.description ||
                    'A leading company specializing in innovation and quality.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
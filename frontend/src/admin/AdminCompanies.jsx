import React, { useEffect, useMemo, useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminTopbar from './AdminTopbar';
import { useAdmin } from '../context/AdminContext';
import { sendMessage as apiSendAdminMessage } from '../api/admin';
import '../shared/admin.css';
import StatusBadge from '../shared/StatusBadge';
import EmptyState from '../shared/EmptyState';
import CompanyProfilePreview from '../shared/CompanyProfilePreview';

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

function getCompanyInitials(name = '') {
  return (
    name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'CO'
  );
}

export default function AdminCompanies() {
  const { data, refreshData } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [wilayaFilter, setWilayaFilter] = useState(ALL);
  const [sortBy, setSortBy] = useState('newest');

  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
  const [messageCompany, setMessageCompany] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [localStatuses, setLocalStatuses] = useState({});

  const companies = useMemo(() => {
    if (!Array.isArray(data.companies)) return [];
    return data.companies.map((c) => ({
      id: c.id,
      name: c.name || 'Unknown',
      email: c.user?.email || 'No email',
      city: c.city || 'Unknown',
      sector: c.sector || 'General',
      offers: c.offers_count || 0,
      candidates: c.candidates_count || 0,
      interns: c.interns_count || 0,
      status: c.user?.status || 'inactive',
      phone: c.phone || '—',
      description: c.description || '',
      logo: c.logo || ''
    }));
  }, [data.companies]);

  // When opening a preview, refresh admin data to avoid stale snapshots
  useEffect(() => {
    if (!selectedCompanyId) return;
    refreshData();
  }, [selectedCompanyId, refreshData]);

  const selectedCompany = useMemo(() => {
    if (!selectedCompanyId) return null;
    return (data.companies || []).find((c) => c.id === selectedCompanyId) || null;
  }, [data.companies, selectedCompanyId]);

  const getCompanyStatus = (company) => {
    return localStatuses[company.id] || company.status || 'inactive';
  };

  const getActionLabel = (company) => {
    const status = getCompanyStatus(company);

    if (status === 'active') return 'Deactivate';
    if (status === 'inactive') return 'Activate';

    return 'Validate';
  };

  const handleStatusAction = (company) => {
    const status = getCompanyStatus(company);

    if (status === 'active') {
      setLocalStatuses((prev) => ({
        ...prev,
        [company.id]: 'inactive'
      }));

      return;
    }

    setLocalStatuses((prev) => ({
      ...prev,
      [company.id]: 'active'
    }));
  };

  const filteredCompanies = useMemo(() => {
    const q = search.toLowerCase().trim();

    const result = companies.filter((company) => {
      const city = company.city || company.location || company.wilaya || '';
      const normalizedCity = normalizeWilayaValue(city);
      const status = localStatuses[company.id] || company.status || 'inactive';
      const sector = company.sector || company.industry || company.category || '';

      const haystack = [
        company.name,
        company.email,
        company.phone,
        company.companyNumber,
        city,
        normalizedCity,
        status,
        sector,
        company.description
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch = !q || haystack.includes(q);
      const matchesStatus = statusFilter === ALL || status === statusFilter;
      const matchesWilaya = wilayaFilter === ALL || normalizedCity === wilayaFilter;

      return matchesSearch && matchesStatus && matchesWilaya;
    });

    if (sortBy === 'name') {
      return [...result].sort((a, b) =>
        String(a.name || '').localeCompare(String(b.name || ''))
      );
    }

    if (sortBy === 'offers') {
      return [...result].sort(
        (a, b) => Number(b.offers || 0) - Number(a.offers || 0)
      );
    }

    if (sortBy === 'candidates') {
      return [...result].sort(
        (a, b) => Number(b.candidates || 0) - Number(a.candidates || 0)
      );
    }

    return result;
  }, [
    companies,
    search,
    statusFilter,
    wilayaFilter,
    sortBy,
    localStatuses
  ]);

  const closeMessageModal = () => {
    setMessageCompany(null);
    setMessageText('');
  };

  const sendMessage = async () => {
    if (!messageText.trim()) {
      alert('Please write a message first.');
      return;
    }

    try {
      const target = messageCompany;
      if (!target) {
        alert('Unable to send message: missing company.');
        return;
      }

      // We stored a mapped object; recover the raw company from admin data
      const rawCompany = (data.companies || []).find((c) => c.id === target.id) || null;
      const userId = rawCompany?.user_id || rawCompany?.user?.id;

      if (!userId) {
        alert('Unable to send message: missing target user.');
        return;
      }

      await apiSendAdminMessage({
        target_user_id: userId,
        title: 'Message from administration',
        message: messageText,
        type: 'admin_message',
      });

      alert(`Message sent to ${target.name || 'company'}`);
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
              <h1 className="admin-section-title">Companies</h1>

              <p className="admin-section-subtitle">
                Manage company accounts, activity, and validation status
              </p>
            </div>
          </div>

          <div className="admin-students-toolbar admin-companies-toolbar">
            <div className="admin-students-search">
              <span>🔍</span>

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company by name, wilaya..."
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="admin-students-select"
            >
              <option value={ALL}>All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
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
              <option value="offers">Sort by: Offers</option>
              <option value="candidates">Sort by: Candidates</option>
            </select>
          </div>

          {filteredCompanies.length ? (
            <div className="admin-student-grid">
              {filteredCompanies.map((company) => {
                const city = company.city || company.location || company.wilaya || '';
                const cityLabel = normalizeWilayaValue(city);
                const status = getCompanyStatus(company);
                const sector =
                  company.sector ||
                  company.industry ||
                  company.category ||
                  'Company Sector';

                return (
                  <div
                    className="admin-student-card admin-company-card"
                    key={company.id || company.name}
                  >
                    <div className="admin-student-card-top admin-company-card-top">
                      <div className="admin-student-avatar admin-company-avatar">
                        {company.logo ? (
                          <img src={company.logo} alt={company.name} />
                        ) : (
                          <span>{getCompanyInitials(company.name)}</span>
                        )}
                      </div>

                      <div className="admin-student-info">
                        <div className="admin-student-title-row">
                          <h3>{company.name}</h3>
                          <StatusBadge status={status} />
                        </div>

                        <p>{sector}</p>

                        <div className="admin-student-meta">
                          <span>📍 {cityLabel || 'Not specified'}</span>
                          <span>✉ {company.email || 'No email'}</span>
                          <span>☎ {company.phone || company.companyNumber || '—'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="admin-company-stats">
                      <div>
                        <span>Offers</span>
                        <strong>{company.offers ?? 0}</strong>
                      </div>

                      <div>
                        <span>Candidates</span>
                        <strong>{company.candidates ?? 0}</strong>
                      </div>

                      <div>
                        <span>Interns</span>
                        <strong>{company.interns ?? company.accepted ?? 0}</strong>
                      </div>
                    </div>

                    <div className="admin-student-internship admin-company-about">
                      <div>
                        <span>About Company</span>
                        <h4>
                          {company.description || 'No company description provided yet.'}
                        </h4>
                      </div>
                    </div>

                    <div className="admin-student-actions">
                      <button
                        type="button"
                        className="admin-student-btn"
                        onClick={() => {
                          setSelectedCompanyId(company.id);
                        }}
                      >
                        View
                      </button>

                      <button
                        type="button"
                        className="admin-student-btn"
                        onClick={() => setMessageCompany(company)}
                      >
                        Message
                      </button>

                      <button
                        type="button"
                        className="admin-student-btn admin-student-btn-primary"
                        onClick={() => handleStatusAction(company)}
                      >
                        {getActionLabel(company)}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No companies found"
              description="Try changing your search or filters."
            />
          )}

          <div className="admin-students-footer">
            <span>
              Showing {filteredCompanies.length ? 1 : 0} to {filteredCompanies.length} of{' '}
              {companies.length} companies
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

        {selectedCompany && (
          <div
            className="admin-simple-modal-backdrop"
            onClick={() => setSelectedCompanyId(null)}
            style={{ overflowY: 'auto', padding: '40px 20px', alignItems: 'flex-start' }}
          >
            <div 
              style={{ maxWidth: '800px', width: '100%', margin: '0 auto', background: 'transparent', position: 'relative' }} 
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedCompanyId(null)} 
                style={{ position: 'absolute', top: '15px', right: '15px', zIndex: 10, background: '#f3f4f6', border: 'none', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4b5563' }}
              >
                ×
              </button>
              <CompanyProfilePreview company={selectedCompany} />
            </div>
          </div>
        )}

        {messageCompany && (
          <div className="admin-simple-modal-backdrop" onClick={closeMessageModal}>
            <div className="admin-simple-modal" onClick={(e) => e.stopPropagation()}>
              <div className="admin-simple-modal-head">
                <div>
                  <p>Send Message</p>
                  <h2>{messageCompany.name}</h2>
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
                <button
                  type="button"
                  className="admin-student-btn"
                  onClick={closeMessageModal}
                >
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
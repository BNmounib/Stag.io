import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { 
  getProfile, 
  updateProfile as apiUpdateProfile,
  getStats as apiGetStats,
  getNotifications as apiGetNotifications
} from '../api/company';

const CompanyContext = createContext(null);

const defaultData = {
  company: {
    name: '',
    email: '',
    phone: '',
    city: '',
    address: '',
    description: '',
    logo: '',
    theme: 'light'
  },
  stats: {
    totalOffers: 0,
    activeOffers: 0,
    totalApplications: 0,
    pendingApplications: 0,
    interviews: 0
  }
};

const asString = (value, fallback = '') => typeof value === 'string' ? value : fallback;

export function CompanyProvider({ children }) {
  const [data, setData] = useState(defaultData);
  const [loading, setLoading] = useState(true);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

  const fetchCompanyData = async () => {
    const token = localStorage.getItem('stagio_token');
    const role = localStorage.getItem('stagio_role');
    
    if (!token || role !== 'company') {
      setLoading(false);
      return;
    }

    try {
      const [profile, stats, notifs] = await Promise.all([
        getProfile(),
        apiGetStats(),
        apiGetNotifications().catch(() => [])
      ]);
      
      setData({
        company: profile,
        stats: stats
      });
      
      const unreadCount = Array.isArray(notifs) ? notifs.filter((n) => !(n.read_status ?? n.read)).length : 0;
      setUnreadNotificationCount(unreadCount);
      
      if (profile.theme) {
        document.body.classList.toggle('dark-mode', profile.theme === 'dark');
      }
    } catch (error) {
      console.error("Failed to fetch company data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanyData();
    
    const handleProfileUpdate = () => fetchCompanyData();
    const handleAuthChange = () => fetchCompanyData();
    
    window.addEventListener('stagio:companyProfileUpdated', handleProfileUpdate);
    window.addEventListener('stagio:authChange', handleAuthChange);
    
    return () => {
      window.removeEventListener('stagio:companyProfileUpdated', handleProfileUpdate);
      window.removeEventListener('stagio:authChange', handleAuthChange);
    };
  }, []);

  const updateCompany = async (patch) => {
    try {
      const updated = await apiUpdateProfile(patch);
      setData(prev => ({ ...prev, company: updated }));

      if (patch.theme) {
        document.body.classList.toggle('dark-mode', patch.theme === 'dark');
      }

      // Ensure we render the server-truth (esp. after refresh/logout/login)
      await fetchCompanyData();

      // Dispatch event so other components or tabs can react
      window.dispatchEvent(new CustomEvent('stagio:companyProfileUpdated', { detail: updated }));
      return updated;
    } catch (error) {
      console.error("Failed to update company profile", error);
      throw error;
    }
  };

  const toggleTheme = () => {
    const nextTheme = data.company.theme === 'dark' ? 'light' : 'dark';
    updateCompany({ theme: nextTheme });
  };

  const refreshStats = async () => {
    try {
      const stats = await apiGetStats();
      setData(prev => ({ ...prev, stats }));
    } catch (error) {
      console.error("Failed to refresh stats", error);
    }
  };

  const refreshNotificationsCount = async () => {
    try {
      const notifs = await apiGetNotifications();
      const unreadCount = Array.isArray(notifs) ? notifs.filter((n) => !(n.read_status ?? n.read)).length : 0;
      setUnreadNotificationCount(unreadCount);
    } catch (error) {
      console.error("Failed to refresh notification count", error);
    }
  };

  const value = useMemo(() => ({
    company: data.company,
    stats: data.stats,
    loading,
    unreadNotificationCount,
    updateCompany,
    toggleTheme,
    refreshStats,
    refreshNotificationsCount,
    refreshProfile: fetchCompanyData
  }), [data, loading, unreadNotificationCount]);

  return (
    <CompanyContext.Provider value={value}>
      {children}
    </CompanyContext.Provider>
  );
}

export const useCompany = () => useContext(CompanyContext);
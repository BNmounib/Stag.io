import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { 
  getStatistics, 
  getStudents, 
  getCompanies, 
  getValidations,
  updateValidationStatus as apiUpdateValidationStatus,
  signAgreement as apiSignAgreement
} from '../api/admin';

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [data, setData] = useState({
    admin: { theme: 'light' },
    stats: {
      total_students: 0,
      placed_students: 0,
      unplaced_students: 0,
      total_companies: 0,
      total_offers: 0,
      total_applications: 0,
      pending_validations: 0,
      skill_demand: []
    },
    students: [],
    companies: [],
    validations: []
  });
  
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    const token = localStorage.getItem('stagio_token');
    const role = localStorage.getItem('stagio_role');
    
    if (!token || role !== 'admin') {
      setLoading(false);
      return;
    }

    try {
      const [statsRes, studentsRes, companiesRes, validationsRes] = await Promise.all([
        getStatistics(),
        getStudents(),
        getCompanies(),
        getValidations()
      ]);
      
      setData(prev => ({
        ...prev,
        stats: statsRes,
        students: studentsRes,
        companies: companiesRes,
        validations: validationsRes
      }));
    } catch (error) {
      console.error("Failed to fetch admin data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
    const handleAuthChange = () => fetchAdminData();
    window.addEventListener('stagio:authChange', handleAuthChange);
    return () => {
      window.removeEventListener('stagio:authChange', handleAuthChange);
    };
  }, []);

  const refreshData = async () => {
    setLoading(true);
    await fetchAdminData();
  };

  const setValidationStatus = async (id, status, reason = '') => {
    try {
      await apiUpdateValidationStatus(id, { status, reason });
      await fetchAdminData(); // Refresh all to get updated validations and stats
    } catch (error) {
      console.error("Failed to update validation status", error);
      throw error;
    }
  };

  const signValidationDocument = async (id, signatureDataUrl) => {
    try {
      await apiSignAgreement(id, { signature: signatureDataUrl });
      await fetchAdminData(); // Refresh all
    } catch (error) {
      console.error("Failed to sign agreement", error);
      throw error;
    }
  };

  const toggleTheme = () => setData((prev) => {
    const newTheme = prev.admin.theme === 'dark' ? 'light' : 'dark';
    document.body.classList.toggle('dark-mode', newTheme === 'dark');
    return { ...prev, admin: { ...prev.admin, theme: newTheme } };
  });

  const value = useMemo(() => ({ 
    data, 
    loading,
    refreshData,
    toggleTheme, 
    setValidationStatus, 
    signValidationDocument 
  }), [data, loading]);

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export const useAdmin = () => useContext(AdminContext);

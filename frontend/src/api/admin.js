import api from './axios';

export const getStudents = async (params) => {
  const response = await api.get('/admin/students', { params });
  return response.data;
};

export const getCompanies = async (params) => {
  const response = await api.get('/admin/companies', { params });
  return response.data;
};

export const getValidations = async (params) => {
  const response = await api.get('/admin/validations', { params });
  return response.data;
};

export const updateValidationStatus = async (id, data) => {
  const response = await api.put(`/admin/validations/${id}/status`, data);
  return response.data;
};

export const signAgreement = async (id, signatureData) => {
  const response = await api.post(`/admin/validations/${id}/sign`, signatureData);
  return response.data;
};

export const getStatistics = async () => {
  const response = await api.get('/admin/statistics');
  return response.data;
};

// Note: For downloading the PDF, it's often better to do it via a direct link or handle the blob
export const getAgreement = async (id) => {
  const response = await api.get(`/admin/validations/${id}`);
  return response.data;
};

export const downloadPdf = async (id) => {
  const response = await api.get(`/admin/validations/${id}/pdf`, {
    responseType: 'blob',
  });
  return response.data;
};

export const sendMessage = async (payload) => {
  const response = await api.post('/admin/messages', payload);
  return response.data;
};

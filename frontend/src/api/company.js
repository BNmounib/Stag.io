import api from './axios';

export const getStats = async () => {
  const response = await api.get('/company/stats');
  return response.data;
};

export const getProfile = async () => {
  const response = await api.get('/company/profile');
  return response.data;
};

export const updateProfile = async (profileData) => {
  const response = await api.put('/company/profile', profileData);
  return response.data;
};

export const getOffers = async () => {
  const response = await api.get('/company/offers');
  return response.data;
};

export const createOffer = async (offerData) => {
  const response = await api.post('/company/offers', offerData);
  return response.data;
};

export const updateOffer = async (id, offerData) => {
  const response = await api.put(`/company/offers/${id}`, offerData);
  return response.data;
};

export const deleteOffer = async (id) => {
  const response = await api.delete(`/company/offers/${id}`);
  return response.data;
};

export const getCandidates = async (params) => {
  const response = await api.get('/company/candidates', { params });
  return response.data;
};

export const updateCandidateStatus = async (applicationId, status) => {
  const response = await api.put(`/company/candidates/${applicationId}/status`, { status });
  return response.data;
};

export const updateCandidateInterview = async (applicationId, interviewData) => {
  const response = await api.put(`/company/candidates/${applicationId}/interview`, interviewData);
  return response.data;
};

export const getNotifications = async () => {
  const response = await api.get('/company/notifications');
  return response.data;
};

export const markNotificationRead = async (id) => {
  const response = await api.put(`/company/notifications/${id}/read`);
  return response.data;
};

export const markAllNotificationsRead = async () => {
  const response = await api.put('/company/notifications/read-all');
  return response.data;
};

export const deleteNotification = async (id) => {
  const response = await api.delete(`/company/notifications/${id}`);
  return response.data;
};

export const deleteAllNotifications = async () => {
  const response = await api.delete('/company/notifications');
  return response.data;
};

export const getAgreement = async (agreementId) => {
  const response = await api.get(`/company/agreements/${agreementId}`);
  return response.data;
};

export const signAgreement = async (agreementId, signatureData) => {
  const response = await api.post(`/company/agreements/${agreementId}/sign`, signatureData);
  return response.data;
};

export const downloadPdf = async (agreementId) => {
  const response = await api.get(`/company/agreements/${agreementId}/pdf`, {
    responseType: 'blob',
  });
  return response.data;
};

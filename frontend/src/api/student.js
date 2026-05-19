import api from './axios';

export const getProfile = async () => {
  const response = await api.get('/student/profile');
  return response.data;
};

export const updateProfile = async (profileData) => {
  const response = await api.put('/student/profile', profileData);
  return response.data;
};

export const getOffers = async (params) => {
  const response = await api.get('/offers', { params });
  return response.data;
};

export const getOffer = async (id) => {
  const response = await api.get(`/offers/${id}`);
  return response.data;
};

export const applyToOffer = async (id) => {
  const response = await api.post(`/offers/${id}/apply`);
  return response.data;
};

export const saveOffer = async (id) => {
  const response = await api.post(`/offers/${id}/save`);
  return response.data;
};

export const unsaveOffer = async (id) => {
  const response = await api.delete(`/offers/${id}/save`);
  return response.data;
};

export const getApplications = async () => {
  const response = await api.get('/student/applications');
  return response.data;
};

export const getNotifications = async () => {
  const response = await api.get('/student/notifications');
  return response.data;
};

export const markNotificationRead = async (id) => {
  const response = await api.put(`/student/notifications/${id}/read`);
  return response.data;
};

export const markAllNotificationsRead = async () => {
  const response = await api.put('/student/notifications/read-all');
  return response.data;
};

export const getAgreement = async (agreementId) => {
  const response = await api.get(`/student/agreements/${agreementId}`);
  return response.data;
};

export const signAgreement = async (agreementId, signatureData) => {
  const response = await api.post(`/student/agreements/${agreementId}/sign`, signatureData);
  return response.data;
};

export const downloadPdf = async (agreementId) => {
  const response = await api.get(`/student/agreements/${agreementId}/pdf`, {
    responseType: 'blob',
  });
  return response.data;
};
export async function deleteNotification(id) {
  const response = await api.delete(`/student/notifications/${id}`);
  return response.data;
}

export async function deleteAllNotifications() {
  const response = await api.delete('/student/notifications');
  return response.data;
}
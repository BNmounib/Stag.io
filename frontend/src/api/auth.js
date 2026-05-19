import api from './axios';

export const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

export const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

export const logout = async () => {
  try {
    await api.post('/auth/logout');
  } catch (error) {
    console.error("Logout API call failed", error);
  }
  localStorage.removeItem('stagio_token');
  localStorage.removeItem('stagio_role');
};

export const getMe = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

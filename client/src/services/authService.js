import api, { setStoredToken } from './api';

export async function loginAdmin(identifier, password) {
  const response = await api.post('/auth/login', { identifier, password });
  const { token, user } = response.data.data;
  setStoredToken(token);
  return { token, user };
}

export async function fetchCurrentUser() {
  const response = await api.get('/auth/me');
  return response.data.data.user;
}

export function logoutAdmin() {
  setStoredToken(null);
}

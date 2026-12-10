import api from './api';

export async function getDashboardStats() {
  const response = await api.get('/dashboard/stats');
  return response.data.data;
}

export async function getAnnouncements(params = {}) {
  const response = await api.get('/announcements', { params });
  return {
    items: response.data.data,
    meta: response.data.meta,
  };
}

export async function getArchivedAnnouncements(params = {}) {
  const response = await api.get('/announcements/archived', { params });
  return {
    items: response.data.data,
    meta: response.data.meta,
  };
}

export async function getAnnouncementById(id, params = {}) {
  const response = await api.get(`/announcements/${id}`, { params });
  return response.data.data;
}

export async function createAnnouncement(payload) {
  const response = await api.post('/announcements', payload);
  return response.data.data;
}

export async function updateAnnouncement(id, payload) {
  const response = await api.put(`/announcements/${id}`, payload);
  return response.data.data;
}

export async function publishAnnouncement(id, payload = {}) {
  const response = await api.patch(`/announcements/${id}/publish`, payload);
  return response.data.data;
}

export async function archiveAnnouncement(id) {
  const response = await api.patch(`/announcements/${id}/archive`);
  return response.data.data;
}

export async function restoreAnnouncement(id) {
  const response = await api.patch(`/announcements/${id}/restore`);
  return response.data.data;
}

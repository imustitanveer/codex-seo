import { apiRequest } from '@/lib/api-client';

export const authApi = {
  signup: (payload) => apiRequest('/api/auth/signup', { method: 'POST', body: payload }),
  signin: (payload) => apiRequest('/api/auth/signin', { method: 'POST', body: payload }),
  requestReset: (payload) => apiRequest('/api/auth/reset-password/request', { method: 'POST', body: payload }),
  confirmReset: (payload) => apiRequest('/api/auth/reset-password/confirm', { method: 'POST', body: payload }),
  me: (token) => apiRequest('/api/auth/me', { token }),
  updateMe: (token, payload) => apiRequest('/api/auth/me', { method: 'PATCH', token, body: payload }),
  uploadAvatar: (token, file) => {
    const form = new FormData();
    form.append('pfp', file);
    return apiRequest('/api/auth/me/pfp', { method: 'PATCH', token, body: form, isFormData: true });
  }
};

import { apiRequest } from '@/lib/api-client';
import { API_BASE_URL } from '@/lib/config';

export const seoApi = {
  createJob: ({ endpoint, token, payload }) => apiRequest(endpoint, { method: 'POST', token, body: payload }),
  listJobs: ({ token, status, endpoint, limit = 100 }) => {
    const params = new URLSearchParams();
    if (status && status !== 'all') params.set('status', status);
    if (endpoint && endpoint !== 'all') params.set('endpoint', endpoint);
    params.set('limit', String(limit));
    return apiRequest(`/api/jobs?${params.toString()}`, { token });
  },
  getJob: (id) => apiRequest(`/api/jobs/${id}`),
  downloadHtmlReport: async (id, token) => {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${API_BASE_URL}/api/jobs/${id}/html`, {
      method: 'GET',
      headers,
      cache: 'no-store',
    });

    if (!res.ok) {
      let message = `Request failed with status ${res.status}`;
      try {
        const data = await res.json();
        message = data?.message || message;
      } catch {}
      throw new Error(message);
    }

    const blob = await res.blob();
    const disposition = res.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename=\"?([^"]+)\"?/i);
    return {
      blob,
      filename: match?.[1] || `seo-report-${id}.html`,
    };
  },
};

import { apiRequest } from '@/lib/api-client';

export const seoApi = {
  createJob: ({ endpoint, token, payload }) => apiRequest(endpoint, { method: 'POST', token, body: payload }),
  listJobs: ({ token, status, endpoint, limit = 100 }) => {
    const params = new URLSearchParams();
    if (status && status !== 'all') params.set('status', status);
    if (endpoint && endpoint !== 'all') params.set('endpoint', endpoint);
    params.set('limit', String(limit));
    return apiRequest(`/api/jobs?${params.toString()}`, { token });
  },
  getJob: (id) => apiRequest(`/api/jobs/${id}`)
};

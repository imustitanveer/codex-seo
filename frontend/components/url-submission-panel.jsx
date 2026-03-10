'use client';

import { useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Sparkles } from 'lucide-react';
import { SEO_SERVICES } from '@/lib/config';
import { seoApi } from '@/services/seo-api';
import { useAuth } from '@/providers/auth-provider';

export function UrlSubmissionPanel({ onJobCreated }) {
  const { token } = useAuth();
  const [selectedService, setSelectedService] = useState('audit');
  const [mode, setMode] = useState('direct');
  const [url, setUrl] = useState('');
  const [sitemapUrls, setSitemapUrls] = useState('/\n/about\n/contact');
  const [error, setError] = useState('');

  const service = useMemo(() => SEO_SERVICES.find((s) => s.key === selectedService), [selectedService]);

  const mutation = useMutation({
    mutationFn: async () => {
      const timeoutMs = mode === 'codex' ? (selectedService === 'audit' ? 600000 : 360000) : undefined;
      const payload =
        selectedService === 'sitemapGenerate'
          ? {
              mode,
              options: {
                origin: url,
                urls: sitemapUrls.split('\n').map((v) => v.trim()).filter(Boolean),
                ...(timeoutMs ? { timeoutMs } : {})
              }
            }
          : { url, mode, options: timeoutMs ? { timeoutMs } : {} };
      return seoApi.createJob({ endpoint: service.endpoint, token, payload });
    },
    onSuccess: (res) => {
      setError('');
      onJobCreated?.(res);
    },
    onError: (err) => setError(err.message || 'Failed to create job')
  });

  return (
    <div className="card p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">Start a new SEO run</p>
          <p className="text-xs text-slate-500">Select service, execution mode, and submit to queue.</p>
        </div>
        <div className="kicker"><Sparkles className="mr-1.5 h-3.5 w-3.5" /> Async pipeline</div>
      </div>

      <div className="flex flex-wrap gap-2">
        {SEO_SERVICES.map((item) => (
          <button
            key={item.key}
            onClick={() => setSelectedService(item.key)}
            className={`rounded-lg border px-3 py-1.5 text-sm ${selectedService === item.key ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-slate-600">{service?.description}</p>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="md:col-span-2">
          <input
            className="input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={selectedService === 'sitemapGenerate' ? 'https://example.com' : 'https://example.com/page'}
          />
        </div>
        <select className="input" value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="direct">direct</option>
          <option value="codex">codex</option>
        </select>
      </div>

      {selectedService === 'sitemapGenerate' && (
        <textarea
          className="input mt-3 min-h-24"
          value={sitemapUrls}
          onChange={(e) => setSitemapUrls(e.target.value)}
          placeholder="One URL path per line"
        />
      )}

      {error && <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-xs text-slate-500">The backend returns a job ID immediately, then processes in background.</p>
        <button onClick={() => mutation.mutate()} disabled={mutation.isPending || !url} className="btn-primary w-full sm:w-auto">
          {mutation.isPending ? 'Submitting...' : 'Submit Job'}
        </button>
      </div>
    </div>
  );
}

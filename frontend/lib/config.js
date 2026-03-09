export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

export const SEO_SERVICES = [
  { key: 'audit', label: 'Full Audit', endpoint: '/api/seo/audit', description: 'Complete site health, score, and action plan.' },
  { key: 'technical', label: 'Technical', endpoint: '/api/seo/technical', description: 'Crawlability, indexability, redirects, and headers.' },
  { key: 'schema', label: 'Schema', endpoint: '/api/seo/schema', description: 'Structured data detection and validation.' },
  { key: 'content', label: 'Content', endpoint: '/api/seo/content', description: 'On-page quality, headings, and trust signals.' },
  { key: 'geo', label: 'GEO / AI Search', endpoint: '/api/seo/geo', description: 'AI citation readiness and generative visibility.' },
  { key: 'page', label: 'Page', endpoint: '/api/seo/page', description: 'Single-page deep SEO diagnostics.' },
  { key: 'sitemapAnalyze', label: 'Sitemap Analyze', endpoint: '/api/seo/sitemap/analyze', description: 'Validate sitemap and robots hints.' },
  { key: 'sitemapGenerate', label: 'Sitemap Generate', endpoint: '/api/seo/sitemap/generate', description: 'Generate XML-ready sitemap payload.' }
];

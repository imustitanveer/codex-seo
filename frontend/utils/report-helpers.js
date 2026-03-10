export const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'info'];

export const severityTone = {
  critical: { label: 'Critical', chip: 'bg-red-100 text-red-700 border-red-200', accent: 'border-l-red-500', icon: 'text-red-600' },
  high: { label: 'High', chip: 'bg-rose-100 text-rose-700 border-rose-200', accent: 'border-l-rose-500', icon: 'text-rose-600' },
  medium: { label: 'Medium', chip: 'bg-amber-100 text-amber-700 border-amber-200', accent: 'border-l-amber-500', icon: 'text-amber-600' },
  low: { label: 'Low', chip: 'bg-sky-100 text-sky-700 border-sky-200', accent: 'border-l-sky-500', icon: 'text-sky-600' },
  info: { label: 'Info', chip: 'bg-teal-100 text-teal-700 border-teal-200', accent: 'border-l-teal-500', icon: 'text-teal-600' }
};

const IMPACT_HIGH_RE = /critical|urgent|blocking|index|crawl|canonical|schema|security|render|broken|error/i;
const EFFORT_LOW_RE = /add|update|set|fix|ensure|include|use|create|validate/i;

export function classifyRecommendation(text = '') {
  const impact = IMPACT_HIGH_RE.test(text) ? 'High impact' : 'Medium impact';
  const effort = EFFORT_LOW_RE.test(text) && text.length < 120 ? 'Low effort' : 'Medium effort';
  const priority = impact === 'High impact' && effort === 'Low effort' ? 'Quick win' : impact === 'High impact' ? 'Strategic' : 'Maintenance';
  return { impact, effort, priority };
}

export function groupFindings(findings = []) {
  const buckets = {};
  findings.forEach((f) => {
    const category = f.category || 'general';
    if (!buckets[category]) buckets[category] = [];
    buckets[category].push(f);
  });
  return Object.entries(buckets)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([category, items]) => ({ category, items }));
}

export function severityCounts(findings = []) {
  const map = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  findings.forEach((f) => {
    map[f.severity || 'info'] = (map[f.severity || 'info'] || 0) + 1;
  });
  return map;
}

export function categoryCounts(findings = []) {
  const map = {};
  findings.forEach((f) => {
    const category = f.category || 'general';
    map[category] = (map[category] || 0) + 1;
  });
  return map;
}

export function computeDurationMs(job) {
  const start = job?.startedAt ? new Date(job.startedAt).getTime() : null;
  const end = job?.finishedAt ? new Date(job.finishedAt).getTime() : null;
  if (!start || !end || end < start) return null;
  return end - start;
}

export function formatDuration(ms) {
  if (!ms || ms < 1000) return ms ? `${ms} ms` : 'n/a';
  const sec = Math.round(ms / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${min}m ${rem}s`;
}

export function deriveHighlights(findings = []) {
  const priorities = findings.filter((f) => ['critical', 'high', 'medium'].includes(f.severity || 'info')).slice(0, 3);
  const strengths = findings.filter((f) => (f.severity || 'info') === 'info').slice(0, 3);
  return { priorities, strengths };
}

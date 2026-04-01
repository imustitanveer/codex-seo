'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { CalendarClock, Download, Gauge, ListTree, PlayCircle } from 'lucide-react';
import { AuthGuard } from '@/components/auth-guard';
import { seoApi } from '@/services/seo-api';
import { StatusBadge } from '@/components/status-badge';
import { LoadingPanel, ErrorPanel, EmptyPanel } from '@/components/ui/state-panel';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { ExecutiveSummaryCard } from '@/components/report/executive-summary-card';
import { FindingsBoard } from '@/components/report/findings-board';
import { RecommendationsPlan } from '@/components/report/recommendations-plan';
import { LogsTimeline } from '@/components/report/logs-timeline';
import { RawOutputPanel } from '@/components/report/raw-output-panel';
import { MarkdownReport } from '@/components/report/markdown-report';
import {
  categoryCounts,
  computeDurationMs,
  deriveHighlights,
  formatDuration,
  severityCounts,
} from '@/utils/report-helpers';

const severityColors = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#f59e0b',
  low: '#0ea5e9',
  info: '#14b8a6',
};

export default function JobDetailPage() {
  const { id } = useParams();
  const [downloadState, setDownloadState] = useState({ loading: false, error: '' });
  const query = useQuery({
    queryKey: ['job', id],
    queryFn: () => seoApi.getJob(id),
    refetchInterval: (q) => {
      const status = q.state.data?.job?.status;
      return status === 'running' || status === 'queued' ? 5000 : false;
    },
  });

  const job = query.data?.job;
  const result = job?.resultJson || {};
  const findings = Array.isArray(result.findings) ? result.findings : [];
  const recommendations = Array.isArray(result.recommendations) ? result.recommendations : [];
  const score = Number(result.score || 0);

  const severityMap = useMemo(() => severityCounts(findings), [findings]);
  const categoryMap = useMemo(() => categoryCounts(findings), [findings]);
  const { priorities, strengths } = useMemo(() => deriveHighlights(findings), [findings]);

  const severityData = useMemo(
    () =>
      Object.entries(severityMap)
        .map(([name, value]) => ({ name, value }))
        .filter((item) => item.value > 0),
    [severityMap]
  );

  const categoryData = useMemo(
    () => Object.entries(categoryMap).map(([category, count]) => ({ category, count })),
    [categoryMap]
  );

  const radarData = useMemo(
    () => categoryData.slice(0, 6).map((item) => ({ subject: item.category, value: item.count })),
    [categoryData]
  );

  const durationLabel = formatDuration(computeDurationMs(job));

  const handleDownloadHtml = async () => {
    if (!job || job.status !== 'completed') return;
    setDownloadState({ loading: true, error: '' });

    try {
      const { blob, filename } = await seoApi.downloadHtmlReport(id);
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(blobUrl);
      setDownloadState({ loading: false, error: '' });
    } catch (error) {
      setDownloadState({ loading: false, error: error.message || 'Failed to download HTML report' });
    }
  };

  return (
    <AuthGuard>
      <div className="app-shell space-y-6 py-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link href="/dashboard" className="text-sm text-brand-700 hover:underline">
              ← Back to dashboard
            </Link>
            <h1 className="mt-2 text-3xl font-semibold capitalize">{job?.endpoint || 'SEO Job'} report</h1>
            <p className="mt-1 text-xs text-slate-500">Job ID: {id}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {job && <StatusBadge status={job.status} />}
            <button
              onClick={handleDownloadHtml}
              disabled={!job || job.status !== 'completed' || downloadState.loading}
              className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="mr-2 h-4 w-4" />
              {downloadState.loading ? 'Generating HTML...' : 'Download HTML Report'}
            </button>
          </div>
        </div>
        {downloadState.error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {downloadState.error}
          </div>
        )}

        {query.isLoading ? (
          <LoadingPanel message="Rendering premium report..." />
        ) : query.error ? (
          <ErrorPanel title="Unable to load report" message={query.error.message} />
        ) : !job ? (
          <EmptyPanel title="Job not found" message="It may have expired or the ID is invalid." />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <TopMetric icon={Gauge} title="Score" value={<AnimatedNumber value={score} />} highlight />
              <TopMetric icon={ListTree} title="Findings" value={<AnimatedNumber value={findings.length} />} />
              <TopMetric icon={PlayCircle} title="Recommendations" value={<AnimatedNumber value={recommendations.length} />} />
              <TopMetric icon={CalendarClock} title="Duration" value={durationLabel} />
              <TopMetric icon={CalendarClock} title="Mode" value={job.mode || 'n/a'} />
            </div>

            <ExecutiveSummaryCard
              summary={result.summary}
              score={result.score}
              severity={result.severity || 'info'}
              priorities={priorities}
              strengths={strengths}
            />

            <div className="grid gap-4 xl:grid-cols-2">
              <ChartCard title="Severity composition" subtitle="Urgency profile of this report">
                {severityData.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={severityData} dataKey="value" nameKey="name" outerRadius={100} innerRadius={55}>
                        {severityData.map((entry) => (
                          <Cell key={entry.name} fill={severityColors[entry.name]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <MiniEmpty text="No severity values available" />
                )}
              </ChartCard>

              <ChartCard title="Category distribution" subtitle="Issue concentration by domain">
                {categoryData.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={64} />
                      <YAxis allowDecimals={false} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <MiniEmpty text="No category data available" />
                )}
              </ChartCard>
            </div>

            <ChartCard title="Issue radar" subtitle="Relative spread across top categories" height="h-[320px]">
              {radarData.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                    <PolarRadiusAxis allowDecimals={false} />
                    <Radar name="Findings" dataKey="value" stroke="#0d9488" fill="#14b8a6" fillOpacity={0.35} />
                    <Tooltip contentStyle={tooltipStyle} />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <MiniEmpty text="Not enough category data for radar visualization" />
              )}
            </ChartCard>

            <div className="grid gap-4 xl:grid-cols-2">
              <FindingsBoard findings={findings} />
              <RecommendationsPlan recommendations={recommendations} />
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              <ExecutionMeta job={job} />
              <LogsTimeline logs={job.logs || []} />
            </div>

            <MarkdownReport markdown={job.resultMarkdown} />
            <RawOutputPanel rawCodexOutput={job.rawCodexOutput} />
          </>
        )}
      </div>
    </AuthGuard>
  );
}

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid #e2e8f0',
  boxShadow: '0 10px 28px -14px rgba(15,23,42,0.4)',
};

function TopMetric({ icon: Icon, title, value, highlight }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="premium-panel p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs uppercase tracking-wide text-slate-500">{title}</p>
        <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className={`mt-2 text-2xl font-semibold tracking-tight ${highlight ? 'text-brand-700' : 'text-slate-900'}`}>{value}</p>
    </motion.div>
  );
}

function ChartCard({ title, subtitle, children, height = 'h-[320px]' }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`card p-4 ${height} bg-gradient-to-b from-white to-slate-50`}>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-xs text-slate-500">{subtitle}</p>
      <div className="mt-2 h-[82%]">{children}</div>
    </motion.div>
  );
}

function MiniEmpty({ text }) {
  return <div className="flex h-full items-center justify-center text-sm text-slate-500">{text}</div>;
}

function ExecutionMeta({ job }) {
  return (
    <div className="card p-5">
      <h3 className="text-lg font-semibold">Execution details</h3>
      <div className="mt-3 grid gap-2 text-sm">
        <Meta label="Endpoint" value={job.endpoint} />
        <Meta label="Mode" value={job.mode} />
        <Meta label="Status" value={job.status} />
        <Meta label="Created" value={job.createdAt ? new Date(job.createdAt).toLocaleString() : 'n/a'} />
        <Meta label="Started" value={job.startedAt ? new Date(job.startedAt).toLocaleString() : 'n/a'} />
        <Meta label="Finished" value={job.finishedAt ? new Date(job.finishedAt).toLocaleString() : 'n/a'} />
        <Meta label="Thread ID" value={job.resultJson?.metadata?.threadId || 'n/a'} mono />
      </div>
    </div>
  );
}

function Meta({ label, value, mono }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
      <span className="text-slate-500">{label}</span>
      <span className={mono ? 'max-w-[65%] break-all font-mono text-xs text-slate-800' : 'text-right text-slate-800'}>{value}</span>
    </div>
  );
}

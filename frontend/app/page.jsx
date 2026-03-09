import Link from 'next/link';
import { ArrowRight, BarChart3, Bot, FileSearch, Radar, ShieldCheck, Sparkles } from 'lucide-react';

const features = [
  { icon: FileSearch, title: 'Full SEO Audit', text: 'Generate executive-ready reports with score, severity, and prioritized actions.' },
  { icon: ShieldCheck, title: 'Technical SEO', text: 'Catch crawlability, indexability, redirects, canonicals, and header risks early.' },
  { icon: Sparkles, title: 'Schema Intelligence', text: 'Validate structured data coverage and uncover rich-result opportunities.' },
  { icon: BarChart3, title: 'Content Performance', text: 'Evaluate metadata quality, readability, trust signals, and topical depth.' },
  { icon: Bot, title: 'GEO / AI Search', text: 'Measure readiness for AI search surfaces, citations, and answer extraction.' },
  { icon: Radar, title: 'Async Job Orchestration', text: 'Queue instantly, monitor live logs, and review polished analytics pages.' }
];

export default function HomePage() {
  return (
    <div>
      <section className="app-shell pb-16 pt-20 md:pt-24">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <div className="kicker mb-4">Modern SEO intelligence for teams</div>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-ink md:text-5xl">
              Ship technical SEO wins faster with async audits and analytics-grade reporting.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              SearchPilot gives growth teams one platform to submit audits, track execution, and convert raw crawl output into clear recommendations for engineering, content, and leadership.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="btn-primary">Start free <ArrowRight className="ml-2 h-4 w-4" /></Link>
              <Link href="/dashboard" className="btn-secondary">See dashboard</Link>
            </div>
            <div className="mt-6 grid max-w-xl grid-cols-3 gap-3 text-sm">
              <div className="card-muted p-3"><p className="text-slate-500">Avg job setup</p><p className="text-lg font-semibold">&lt; 10s</p></div>
              <div className="card-muted p-3"><p className="text-slate-500">Report format</p><p className="text-lg font-semibold">JSON + MD</p></div>
              <div className="card-muted p-3"><p className="text-slate-500">Execution</p><p className="text-lg font-semibold">Direct / Codex</p></div>
            </div>
          </div>

          <div className="card overflow-hidden p-6">
            <div className="rounded-xl bg-slate-950 p-5 text-slate-100">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Live analytics snapshot</p>
                <span className="rounded-full bg-emerald-500/20 px-2 py-1 text-xs font-semibold text-emerald-300">Completed</span>
              </div>
              <h3 className="text-xl font-semibold">SEO Audit · aibymusti.com</h3>
              <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
                <Metric title="Score" value="84" />
                <Metric title="Findings" value="12" />
                <Metric title="Recommendations" value="9" />
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full w-[84%] rounded-full bg-gradient-to-r from-emerald-400 via-brand-500 to-blue-500" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="app-shell py-16">
        <div className="mb-8 flex flex-col gap-2">
          <h2 className="section-title">Built for modern SEO execution</h2>
          <p className="max-w-3xl text-slate-600">From tactical audits to AI-search readiness, every workflow is optimized for asynchronous operations and decision-ready outputs.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-5">
              <div className="inline-flex rounded-lg bg-brand-50 p-2 text-brand-700"><Icon className="h-5 w-5" /></div>
              <h3 className="mt-3 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="workflow" className="app-shell py-16">
        <div className="card p-8">
          <h2 className="section-title">Three-step workflow</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <Step number="01" title="Submit a run" text="Choose service type, URL, and execution mode in one panel." />
            <Step number="02" title="Track progress" text="Get instant job ID, live status chips, and structured log timeline." />
            <Step number="03" title="Present outcomes" text="Share scorecards, severity distribution, markdown report, and action list." />
          </div>
        </div>
      </section>

      <section id="results" className="app-shell pb-20 pt-8">
        <div className="card flex flex-col items-start justify-between gap-4 p-8 md:flex-row md:items-center">
          <div>
            <h2 className="section-title">Demo-ready result pages your stakeholders actually understand</h2>
            <p className="mt-2 max-w-2xl text-slate-600">Transform technical logs into premium visual dashboards: score bars, category charts, severity breakdowns, and structured recommendations.</p>
          </div>
          <Link href="/signup" className="btn-primary">Create your workspace</Link>
        </div>
      </section>
    </div>
  );
}

function Metric({ title, value }) {
  return <div className="rounded-lg bg-slate-900/80 p-3"><p className="text-slate-400">{title}</p><p className="text-2xl font-semibold">{value}</p></div>;
}

function Step({ number, title, text }) {
  return (
    <div className="card-muted p-4">
      <p className="text-xs font-semibold tracking-[0.18em] text-brand-700">{number}</p>
      <h3 className="mt-2 font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-slate-600">{text}</p>
    </div>
  );
}

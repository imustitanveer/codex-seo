'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, Bot, FileSearch, Radar, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';

const features = [
  { icon: FileSearch, title: 'Full SEO Audit', text: 'Generate executive-ready reports with score, severity, and prioritized actions.' },
  { icon: ShieldCheck, title: 'Technical SEO', text: 'Catch crawlability, indexability, redirects, canonicals, and header risks early.' },
  { icon: Sparkles, title: 'Schema Intelligence', text: 'Validate structured data coverage and uncover rich-result opportunities.' },
  { icon: BarChart3, title: 'Content Performance', text: 'Evaluate metadata quality, readability, trust signals, and topical depth.' },
  { icon: Bot, title: 'GEO / AI Search', text: 'Measure readiness for AI search surfaces, citations, and answer extraction.' },
  { icon: Radar, title: 'Async Job Orchestration', text: 'Queue instantly, monitor live logs, and review polished analytics pages.' }
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: 0.05 * i, duration: 0.5 } })
};

export default function HomePage() {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(circle_at_18%_12%,rgba(16,185,129,0.22),transparent_36%),radial-gradient(circle_at_80%_4%,rgba(59,130,246,0.2),transparent_34%)]" />
      <section className="app-shell pb-20 pt-20 md:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={1}>
            <div className="kicker mb-4">Modern SEO intelligence for teams</div>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-ink md:text-6xl">
              Win technical SEO roadmaps faster with
              {" "}
              <span className="gradient-text">asynchronous audits</span>
              {" "}
              and premium reporting.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              SearchPilot gives growth and engineering teams one platform to submit analyses, monitor job progress, and translate technical findings into clear execution plans.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="btn-primary">Start free <ArrowRight className="ml-2 h-4 w-4" /></Link>
              <Link href="/dashboard" className="btn-secondary">See dashboard</Link>
            </div>
            <div className="mt-8 grid max-w-xl grid-cols-3 gap-3 text-sm">
              <Metric title="Avg setup" value="< 10s" />
              <Metric title="Output" value="JSON + MD" />
              <Metric title="Modes" value="Direct / Codex" />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="rounded-full border border-slate-200 bg-white px-2 py-1">Async jobs</span>
              <span className="rounded-full border border-slate-200 bg-white px-2 py-1">JWT auth</span>
              <span className="rounded-full border border-slate-200 bg-white px-2 py-1">Technical + GEO</span>
              <span className="rounded-full border border-slate-200 bg-white px-2 py-1">Executive reports</span>
            </div>
          </motion.div>

          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={2} className="relative">
            <div className="premium-panel p-6">
              <div className="rounded-xl bg-slate-950 p-5 text-slate-100">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Live analytics snapshot</p>
                  <span className="rounded-full bg-emerald-500/20 px-2 py-1 text-xs font-semibold text-emerald-300">Completed</span>
                </div>
                <h3 className="text-xl font-semibold">SEO Audit · aibymusti.com</h3>
                <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
                  <GlassMetric title="Score" value="84" />
                  <GlassMetric title="Findings" value="12" />
                  <GlassMetric title="Recommendations" value="9" />
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                  <motion.div initial={{ width: 0 }} animate={{ width: '84%' }} transition={{ duration: 1 }} className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-brand-500 to-blue-500" />
                </div>
              </div>
            </div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="absolute -bottom-5 -left-5 card hidden w-52 p-3 md:block">
              <div className="flex items-center gap-2 text-brand-700"><TrendingUp className="h-4 w-4" /><p className="text-xs font-semibold uppercase">Health trend</p></div>
              <p className="mt-1 text-sm text-slate-600">+17 points in last 30 days</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="absolute -right-4 top-8 hidden rounded-xl border border-blue-200 bg-blue-50/90 px-3 py-2 text-xs font-medium text-blue-700 backdrop-blur md:block">
              5 active jobs processing
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="app-shell py-16">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
          <div className="mb-8 flex flex-col gap-2">
            <h2 className="section-title">Built for modern SEO execution</h2>
            <p className="max-w-3xl text-slate-600">From tactical audits to AI-search readiness, every workflow is optimized for asynchronous operations and decision-ready outputs.</p>
          </div>
        </motion.div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }, i) => (
            <motion.div key={title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i + 1} className="card p-5 transition hover:-translate-y-1 hover:shadow-xl">
              <div className="inline-flex rounded-lg bg-brand-50 p-2 text-brand-700"><Icon className="h-5 w-5" /></div>
              <h3 className="mt-3 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
            </motion.div>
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
  return <div className="card-muted p-3"><p className="text-slate-500">{title}</p><p className="text-lg font-semibold">{value}</p></div>;
}

function GlassMetric({ title, value }) {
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

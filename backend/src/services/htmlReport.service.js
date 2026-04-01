const APP_NAME = "SearchPilot";

const severityTheme = {
  critical: { label: "Critical", color: "#ef4444", soft: "#fee2e2", border: "#fecaca" },
  high: { label: "High", color: "#f97316", soft: "#ffedd5", border: "#fed7aa" },
  medium: { label: "Medium", color: "#f59e0b", soft: "#fef3c7", border: "#fde68a" },
  low: { label: "Low", color: "#3b82f6", soft: "#dbeafe", border: "#bfdbfe" },
  info: { label: "Info", color: "#14b8a6", soft: "#ccfbf1", border: "#99f6e4" },
};

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const slugify = (value = "report") =>
  String(value)
    .toLowerCase()
    .replace(/https?:\/\//g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "report";

const formatDate = (value) => {
  if (!value) return "n/a";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "n/a" : date.toLocaleString("en-US", { timeZone: "UTC", timeZoneName: "short" });
};

const formatDuration = (startedAt, finishedAt) => {
  if (!startedAt || !finishedAt) return "n/a";
  const start = new Date(startedAt).getTime();
  const end = new Date(finishedAt).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return "n/a";
  const seconds = Math.round((end - start) / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return `${minutes}m ${rem}s`;
};

const markdownInlineToHtml = (text = "") =>
  escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

const markdownToHtml = (markdown = "") => {
  if (!markdown) {
    return "<p>No markdown report available.</p>";
  }

  const lines = String(markdown).split(/\r?\n/);
  const html = [];
  let inList = false;
  let inCode = false;

  const closeList = () => {
    if (inList) {
      html.push("</ul>");
      inList = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (line.startsWith("```")) {
      closeList();
      if (!inCode) {
        html.push("<pre><code>");
        inCode = true;
      } else {
        html.push("</code></pre>");
        inCode = false;
      }
      continue;
    }

    if (inCode) {
      html.push(`${escapeHtml(line)}\n`);
      continue;
    }

    if (!line.trim()) {
      closeList();
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      closeList();
      const level = headingMatch[1].length;
      html.push(`<h${level}>${markdownInlineToHtml(headingMatch[2])}</h${level}>`);
      continue;
    }

    if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${markdownInlineToHtml(line.replace(/^([-*]|\d+\.)\s+/, ""))}</li>`);
      continue;
    }

    if (line.startsWith("> ")) {
      closeList();
      html.push(`<blockquote>${markdownInlineToHtml(line.slice(2))}</blockquote>`);
      continue;
    }

    closeList();
    html.push(`<p>${markdownInlineToHtml(line)}</p>`);
  }

  closeList();
  if (inCode) {
    html.push("</code></pre>");
  }
  return html.join("\n");
};

const renderSeverityBars = (findings = []) => {
  const counts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  findings.forEach((finding) => {
    const key = finding.severity || "info";
    counts[key] = (counts[key] || 0) + 1;
  });
  const total = Object.values(counts).reduce((sum, value) => sum + value, 0) || 1;

  return Object.entries(counts)
    .filter(([, value]) => value > 0)
    .map(([severity, value]) => {
      const theme = severityTheme[severity] || severityTheme.info;
      const width = Math.max(8, Math.round((value / total) * 100));
      return `
        <div class="mini-row">
          <div class="mini-row-head">
            <span class="badge" style="background:${theme.soft};border-color:${theme.border};color:${theme.color}">${theme.label}</span>
            <span>${value}</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${width}%;background:${theme.color}"></div></div>
        </div>
      `;
    })
    .join("");
};

const renderCategoryBars = (findings = []) => {
  const counts = {};
  findings.forEach((finding) => {
    const key = finding.category || "general";
    counts[key] = (counts[key] || 0) + 1;
  });
  const max = Math.max(...Object.values(counts), 1);

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([category, value]) => `
      <div class="mini-row">
        <div class="mini-row-head">
          <span class="mono">${escapeHtml(category)}</span>
          <span>${value}</span>
        </div>
        <div class="bar-track"><div class="bar-fill gradient" style="width:${Math.round((value / max) * 100)}%"></div></div>
      </div>
    `)
    .join("");
};

const renderFindings = (findings = []) => {
  if (!findings.length) {
    return `<div class="empty-card">No findings were returned for this report.</div>`;
  }

  return findings
    .map((finding) => {
      const theme = severityTheme[finding.severity] || severityTheme.info;
      return `
        <article class="finding-card" style="border-left-color:${theme.color}">
          <div class="finding-head">
            <span class="badge" style="background:${theme.soft};border-color:${theme.border};color:${theme.color}">${theme.label}</span>
            <span class="meta-pill">${escapeHtml(finding.category || "general")}</span>
          </div>
          <p class="finding-message">${escapeHtml(finding.message || "No message provided.")}</p>
        </article>
      `;
    })
    .join("");
};

const classifyRecommendation = (text = "") => {
  const impactHigh = /critical|urgent|index|crawl|canonical|schema|security|render|broken|error/i.test(text);
  const effortLow = /add|update|set|fix|ensure|include|use|create|validate/i.test(text) && text.length < 120;
  if (impactHigh && effortLow) return { priority: "Quick win", tone: "#10b981" };
  if (impactHigh) return { priority: "Strategic", tone: "#f97316" };
  return { priority: "Maintenance", tone: "#64748b" };
};

const renderRecommendations = (recommendations = []) => {
  if (!recommendations.length) {
    return `<div class="empty-card">No recommendations were generated.</div>`;
  }

  return recommendations
    .map((text, index) => {
      const meta = classifyRecommendation(text);
      return `
        <article class="recommendation-card">
          <div class="recommendation-head">
            <span class="recommendation-index">${index + 1}</span>
            <span class="meta-pill" style="border-color:${meta.tone};color:${meta.tone}">${meta.priority}</span>
          </div>
          <p>${escapeHtml(text)}</p>
        </article>
      `;
    })
    .join("");
};

const renderLogs = (logs = []) => {
  if (!logs.length) {
    return `<div class="empty-card">No execution logs recorded.</div>`;
  }

  return logs
    .map((log) => `
      <details class="log-item">
        <summary>
          <span class="meta-pill">${escapeHtml(log.level || "info")}</span>
          <span>${escapeHtml(log.message || "No log message")}</span>
          <span class="muted">${formatDate(log.timestamp)}</span>
        </summary>
        ${log.metadata ? `<pre>${escapeHtml(JSON.stringify(log.metadata, null, 2))}</pre>` : ""}
      </details>
    `)
    .join("");
};

const renderMetadata = (job) => {
  const rows = [
    ["Endpoint", job.endpoint],
    ["Mode", job.mode],
    ["Status", job.status],
    ["Created", formatDate(job.createdAt)],
    ["Started", formatDate(job.startedAt)],
    ["Finished", formatDate(job.finishedAt)],
    ["Duration", formatDuration(job.startedAt, job.finishedAt)],
    ["Thread ID", job.resultJson?.metadata?.threadId || "n/a"],
  ];

  return rows
    .map(
      ([label, value]) => `
        <div class="meta-row">
          <span class="muted">${escapeHtml(label)}</span>
          <span class="${label === "Thread ID" ? "mono" : ""}">${escapeHtml(value)}</span>
        </div>
      `
    )
    .join("");
};

class HtmlReportService {
  createFilename(job) {
    const target = job?.input?.url || job?.input?.options?.origin || job?.endpoint || "seo-report";
    return `seo-report-${slugify(target)}-${new Date().getFullYear()}.html`;
  }

  generate(job) {
    const result = job.resultJson || {};
    const findings = Array.isArray(result.findings) ? result.findings : [];
    const recommendations = Array.isArray(result.recommendations) ? result.recommendations : [];
    const theme = severityTheme[result.severity] || severityTheme.info;
    const reportTitle = `${String(job.endpoint || "SEO").toUpperCase()} Report`;
    const targetUrl = job.input?.url || job.input?.options?.origin || "n/a";
    const generatedAt = formatDate(job.finishedAt || job.updatedAt || job.createdAt);
    const markdownHtml = markdownToHtml(job.resultMarkdown || "");

    return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(reportTitle)} | ${APP_NAME}</title>
    <style>
      :root {
        color-scheme: light;
        --bg: #f8fafc;
        --card: rgba(255,255,255,0.96);
        --text: #0f172a;
        --muted: #64748b;
        --border: #e2e8f0;
        --brand: #10b981;
        --brand-strong: #047857;
        --shadow: 0 24px 60px -28px rgba(15, 23, 42, 0.28);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background:
          radial-gradient(circle at 10% 0%, rgba(16,185,129,0.15), transparent 32%),
          radial-gradient(circle at 90% 0%, rgba(59,130,246,0.12), transparent 26%),
          var(--bg);
        color: var(--text);
      }
      .container {
        max-width: 1160px;
        margin: 0 auto;
        padding: 40px 20px 60px;
      }
      .header-card, .section-card {
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 24px;
        box-shadow: var(--shadow);
      }
      .header-card {
        padding: 28px;
        margin-bottom: 20px;
      }
      .section-card {
        padding: 24px;
        margin-top: 18px;
      }
      .kicker {
        display: inline-flex;
        padding: 6px 12px;
        border-radius: 999px;
        background: #ecfdf5;
        border: 1px solid #a7f3d0;
        color: var(--brand-strong);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      h1, h2, h3 { margin: 0; }
      h1 { font-size: 42px; line-height: 1.05; margin-top: 16px; }
      h2 { font-size: 22px; margin-bottom: 12px; }
      h3 { font-size: 16px; margin-bottom: 10px; }
      p { margin: 0; line-height: 1.7; }
      .hero-grid, .stats-grid, .two-col, .three-col {
        display: grid;
        gap: 18px;
      }
      .hero-grid { grid-template-columns: 1.45fr 0.9fr; margin-top: 18px; }
      .stats-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top: 18px; }
      .two-col { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .three-col { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .metric, .mini-panel, .finding-card, .recommendation-card, .empty-card {
        background: #fff;
        border: 1px solid var(--border);
        border-radius: 18px;
      }
      .metric { padding: 18px; }
      .metric-label { color: var(--muted); font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; }
      .metric-value { margin-top: 8px; font-size: 28px; font-weight: 700; }
      .score-ring-wrap {
        display: grid;
        place-items: center;
        gap: 12px;
      }
      .score-ring {
        width: 140px;
        height: 140px;
        border-radius: 999px;
        display: grid;
        place-items: center;
        background: conic-gradient(var(--brand) ${Math.max(0, Math.min(Number(result.score || 0), 100)) * 3.6}deg, #e2e8f0 0deg);
      }
      .score-ring-inner {
        width: 104px;
        height: 104px;
        border-radius: 999px;
        background: #fff;
        display: grid;
        place-items: center;
        text-align: center;
      }
      .score-ring-inner strong { font-size: 34px; display: block; }
      .badge, .meta-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        border-radius: 999px;
        border: 1px solid var(--border);
        padding: 6px 10px;
        font-size: 12px;
        font-weight: 700;
      }
      .meta-pill { color: var(--muted); background: #fff; }
      .summary-card {
        padding: 20px;
        border-radius: 20px;
        background: linear-gradient(135deg, rgba(16,185,129,0.08), rgba(59,130,246,0.06));
        border: 1px solid #d1fae5;
      }
      .bar-track {
        width: 100%;
        height: 10px;
        border-radius: 999px;
        background: #e2e8f0;
        overflow: hidden;
      }
      .bar-fill {
        height: 100%;
        border-radius: 999px;
      }
      .bar-fill.gradient {
        background: linear-gradient(90deg, #10b981, #3b82f6);
      }
      .mini-row + .mini-row { margin-top: 12px; }
      .mini-row-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        margin-bottom: 8px;
      }
      .finding-card {
        padding: 16px;
        border-left: 5px solid var(--border);
      }
      .finding-card + .finding-card { margin-top: 12px; }
      .finding-head, .recommendation-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 10px;
      }
      .finding-message { font-size: 15px; }
      .recommendation-card { padding: 16px; }
      .recommendation-card + .recommendation-card { margin-top: 12px; }
      .recommendation-index {
        width: 28px;
        height: 28px;
        border-radius: 999px;
        display: inline-grid;
        place-items: center;
        background: #ecfdf5;
        color: var(--brand-strong);
        font-weight: 800;
        font-size: 12px;
      }
      .log-item {
        border: 1px solid var(--border);
        border-radius: 16px;
        background: #fff;
        padding: 12px 14px;
      }
      .log-item + .log-item { margin-top: 10px; }
      .log-item summary {
        list-style: none;
        display: grid;
        grid-template-columns: auto 1fr auto;
        gap: 10px;
        align-items: center;
        cursor: pointer;
        font-size: 14px;
      }
      .log-item pre, .markdown-wrap pre {
        margin: 12px 0 0;
        background: #0f172a;
        color: #e2e8f0;
        border-radius: 14px;
        padding: 14px;
        overflow: auto;
        font-size: 12px;
      }
      .markdown-wrap h1 { font-size: 30px; margin-top: 8px; }
      .markdown-wrap h2 {
        font-size: 22px;
        margin-top: 28px;
        padding-bottom: 8px;
        border-bottom: 1px solid var(--border);
      }
      .markdown-wrap h3 { font-size: 17px; margin-top: 22px; }
      .markdown-wrap p, .markdown-wrap li { color: #334155; }
      .markdown-wrap ul { padding-left: 20px; }
      .markdown-wrap blockquote {
        margin: 14px 0;
        padding: 10px 14px;
        border-left: 4px solid var(--brand);
        background: #ecfdf5;
        border-radius: 0 12px 12px 0;
      }
      .markdown-wrap code {
        background: #f1f5f9;
        padding: 2px 6px;
        border-radius: 6px;
        font-size: 12px;
      }
      .meta-grid {
        display: grid;
        gap: 10px;
      }
      .meta-row {
        display: flex;
        align-items: start;
        justify-content: space-between;
        gap: 14px;
        padding: 12px 14px;
        border-radius: 14px;
        border: 1px solid var(--border);
        background: #f8fafc;
      }
      .muted { color: var(--muted); }
      .mono {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 12px;
        word-break: break-all;
      }
      .footer {
        margin-top: 24px;
        text-align: center;
        color: var(--muted);
        font-size: 12px;
      }
      @media print {
        body { background: white; }
        .container { padding: 0; max-width: none; }
        .header-card, .section-card { box-shadow: none; }
      }
      @media (max-width: 900px) {
        .hero-grid, .stats-grid, .two-col, .three-col { grid-template-columns: 1fr; }
        h1 { font-size: 32px; }
      }
    </style>
  </head>
  <body>
    <main class="container">
      <section class="header-card">
        <span class="kicker">${APP_NAME}</span>
        <h1>${escapeHtml(reportTitle)}</h1>
        <div class="hero-grid">
          <div class="summary-card">
            <div class="finding-head">
              <span class="badge" style="background:${theme.soft};border-color:${theme.border};color:${theme.color}">${theme.label}</span>
              <span class="meta-pill">${escapeHtml(job.mode || "unknown")}</span>
            </div>
            <p>${escapeHtml(result.summary || "No summary provided.")}</p>
            <div class="stats-grid">
              <div class="metric"><div class="metric-label">URL analyzed</div><div class="metric-value" style="font-size:16px">${escapeHtml(targetUrl)}</div></div>
              <div class="metric"><div class="metric-label">Generated</div><div class="metric-value" style="font-size:16px">${escapeHtml(generatedAt)}</div></div>
              <div class="metric"><div class="metric-label">Findings</div><div class="metric-value">${findings.length}</div></div>
              <div class="metric"><div class="metric-label">Recommendations</div><div class="metric-value">${recommendations.length}</div></div>
            </div>
          </div>
          <div class="score-ring-wrap">
            <div class="score-ring"><div class="score-ring-inner"><strong>${escapeHtml(result.score ?? "n/a")}</strong><span class="muted">Score</span></div></div>
            <div class="bar-track"><div class="bar-fill gradient" style="width:${Math.max(0, Math.min(Number(result.score || 0), 100))}%"></div></div>
          </div>
        </div>
      </section>

      <section class="section-card">
        <h2>Executive Summary</h2>
        <p>${escapeHtml(result.summary || "No summary available.")}</p>
      </section>

      <section class="section-card">
        <h2>Visual Summaries</h2>
        <div class="two-col">
          <div class="mini-panel" style="padding:18px">
            <h3>Severity distribution</h3>
            ${renderSeverityBars(findings)}
          </div>
          <div class="mini-panel" style="padding:18px">
            <h3>Category breakdown</h3>
            ${renderCategoryBars(findings)}
          </div>
        </div>
      </section>

      <section class="section-card">
        <h2>Findings</h2>
        ${renderFindings(findings)}
      </section>

      <section class="section-card">
        <h2>Recommendations</h2>
        ${renderRecommendations(recommendations)}
      </section>

      <section class="section-card">
        <h2>Detailed Markdown Report</h2>
        <div class="markdown-wrap">${markdownHtml}</div>
      </section>

      <section class="section-card">
        <h2>Execution Timeline</h2>
        ${renderLogs(job.logs || [])}
      </section>

      <section class="section-card">
        <h2>Metadata</h2>
        <div class="meta-grid">${renderMetadata(job)}</div>
      </section>

      <p class="footer">Generated by ${APP_NAME} • Offline HTML export</p>
    </main>
  </body>
</html>`;
  }
}

module.exports = new HtmlReportService();

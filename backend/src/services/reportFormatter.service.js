const baseResponse = ({
  success,
  mode,
  endpoint,
  input,
  summary = null,
  findings = [],
  recommendations = [],
  severity = "info",
  score = null,
  metadata = {},
  rawArtifacts = {},
  rawCodexOutput = null,
  errors = [],
}) => ({
  success,
  mode,
  endpoint,
  input,
  summary,
  findings,
  recommendations,
  severity,
  score,
  metadata,
  rawArtifacts,
  rawCodexOutput,
  errors,
  timestamp: new Date().toISOString(),
});

const success = (payload) =>
  baseResponse({
    success: true,
    ...payload,
  });

const failure = (payload) =>
  baseResponse({
    success: false,
    ...payload,
  });

const severityRank = {
  critical: 5,
  high: 4,
  medium: 3,
  low: 2,
  info: 1,
};

const classifyRecommendation = (text = "") => {
  const impactHigh = /critical|urgent|index|crawl|canonical|schema|security|render|broken|error/i.test(text);
  const effortLow = /add|update|set|fix|ensure|include|use|create|validate/i.test(text) && text.length < 120;
  const impact = impactHigh ? "High" : "Medium";
  const effort = effortLow ? "Low" : "Medium";
  const priority = impactHigh && effortLow ? "Quick win" : impactHigh ? "Strategic" : "Maintenance";
  return { impact, effort, priority };
};

const formatMetadataValue = (value) => {
  if (value === null || value === undefined) return "n/a";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return `\`${JSON.stringify(value)}\``;
};

const toMarkdown = (report = {}, context = {}) => {
  const findings = Array.isArray(report.findings) ? report.findings : [];
  const recommendations = Array.isArray(report.recommendations) ? report.recommendations : [];
  const metadata = report.metadata && typeof report.metadata === "object" ? report.metadata : {};

  const severityMap = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  findings.forEach((item) => {
    const severity = item.severity || "info";
    if (severityMap[severity] !== undefined) {
      severityMap[severity] += 1;
    }
  });

  const sortedFindings = [...findings].sort(
    (a, b) => (severityRank[b.severity || "info"] || 0) - (severityRank[a.severity || "info"] || 0)
  );

  const topIssues = sortedFindings.filter((item) => ["critical", "high", "medium"].includes(item.severity || "info")).slice(0, 5);
  const strengths = sortedFindings.filter((item) => (item.severity || "info") === "info").slice(0, 4);

  const recommendationRows =
    recommendations.length > 0
      ? recommendations
          .map((text, idx) => {
            const meta = classifyRecommendation(text);
            return `${idx + 1}. **${meta.priority}** (${meta.impact} impact / ${meta.effort} effort): ${text}`;
          })
          .join("\n")
      : "1. No recommendations generated.";

  const topIssueRows =
    topIssues.length > 0
      ? topIssues.map((item, idx) => `${idx + 1}. **[${(item.severity || "info").toUpperCase()}]** ${item.category || "general"}: ${item.message}`).join("\n")
      : "- No high-priority issues detected.";

  const strengthsRows =
    strengths.length > 0
      ? strengths.map((item, idx) => `${idx + 1}. ${item.category || "general"}: ${item.message}`).join("\n")
      : "- No strengths explicitly identified yet.";

  const metadataRows =
    Object.keys(metadata).length > 0
      ? Object.entries(metadata)
          .map(([key, value]) => `- **${key}**: ${formatMetadataValue(value)}`)
          .join("\n")
      : "- None";

  const executionRows = [
    `- **Status**: ${context.status || "completed"}`,
    `- **Created At**: ${context.createdAt || "n/a"}`,
    `- **Started At**: ${context.startedAt || "n/a"}`,
    `- **Finished At**: ${context.finishedAt || "n/a"}`,
  ].join("\n");

  return [
    `# SEO ${String(report.endpoint || "Report").toUpperCase()} Report`,
    "",
    "## Executive Summary",
    report.summary || "No summary provided.",
    "",
    "## Score Snapshot",
    `- **Score**: ${report.score ?? "n/a"}`,
    `- **Overall Severity**: **${report.severity || "info"}**`,
    `- **Findings Count**: ${findings.length}`,
    `- **Recommendations Count**: ${recommendations.length}`,
    "",
    "## Severity Breakdown",
    `- Critical: ${severityMap.critical}`,
    `- High: ${severityMap.high}`,
    `- Medium: ${severityMap.medium}`,
    `- Low: ${severityMap.low}`,
    `- Info: ${severityMap.info}`,
    "",
    "## Key Issues",
    topIssueRows,
    "",
    "## Strengths",
    strengthsRows,
    "",
    "## Recommendation Plan",
    recommendationRows,
    "",
    "## Metadata",
    metadataRows,
    "",
    "## Execution Details",
    `- **Mode**: ${report.mode || "unknown"}`,
    `- **Endpoint**: ${report.endpoint || "n/a"}`,
    executionRows,
    "",
    "## Next Steps",
    "1. Prioritize Quick wins in the next sprint.",
    "2. Validate changes in search console and schema validators.",
    "3. Re-run this report to measure improvement.",
  ].join("\n");
};

module.exports = {
  success,
  failure,
  toMarkdown,
};

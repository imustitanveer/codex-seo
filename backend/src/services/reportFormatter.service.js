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

const toMarkdown = (report = {}) => {
  const findings = Array.isArray(report.findings) ? report.findings : [];
  const recommendations = Array.isArray(report.recommendations) ? report.recommendations : [];
  const metadata = report.metadata && typeof report.metadata === "object" ? report.metadata : {};

  const metadataRows = Object.entries(metadata)
    .map(([key, value]) => `- **${key}**: ${typeof value === "string" ? value : JSON.stringify(value)}`)
    .join("\n");

  const findingRows =
    findings.length > 0
      ? findings.map((item, idx) => `${idx + 1}. [${item.severity || "info"}] ${item.category || "general"}: ${item.message}`).join("\n")
      : "1. No major findings recorded.";

  const recommendationRows =
    recommendations.length > 0
      ? recommendations.map((item, idx) => `${idx + 1}. ${item}`).join("\n")
      : "1. No recommendations generated.";

  return [
    `# SEO ${String(report.endpoint || "Report").toUpperCase()} Report`,
    "",
    `- **Mode**: ${report.mode || "unknown"}`,
    `- **Score**: ${report.score ?? "n/a"}`,
    `- **Severity**: ${report.severity || "info"}`,
    "",
    "## Summary",
    report.summary || "No summary provided.",
    "",
    "## Findings",
    findingRows,
    "",
    "## Recommendations",
    recommendationRows,
    "",
    "## Metadata",
    metadataRows || "- None",
  ].join("\n");
};

module.exports = {
  success,
  failure,
  toMarkdown,
};

const codexService = require("./codex.service");
const seoDirectService = require("./seoDirect.service");

const OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    findings: {
      type: "array",
      items: {
        type: "object",
        properties: {
          severity: { type: "string", enum: ["critical", "high", "medium", "low", "info"] },
          category: { type: "string" },
          message: { type: "string" },
        },
        required: ["severity", "category", "message"],
        additionalProperties: false,
      },
    },
    recommendations: {
      type: "array",
      items: { type: "string" },
    },
    severity: { type: "string", enum: ["critical", "high", "medium", "low", "info"] },
    score: { type: "number" },
    metadata: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  required: ["summary", "findings", "recommendations", "severity", "score", "metadata"],
  additionalProperties: false,
};

const ENDPOINT_TO_SKILL = {
  audit: "seo-audit",
  technical: "seo-technical",
  schema: "seo-schema",
  content: "seo-content",
  geo: "seo-geo",
  page: "seo-page",
  sitemapAnalyze: "seo-sitemap",
  sitemapGenerate: "seo-sitemap",
};

class SeoExecutionService {
  async execute({ endpoint, mode, input, options = {}, onLog }) {
    const log =
      typeof onLog === "function"
        ? onLog
        : () => {};

    if (mode === "direct") {
      log({ level: "info", message: "Running in direct mode" });
      return this.executeDirect({ endpoint, input, options, onLog: log });
    }

    if (mode === "codex") {
      log({ level: "info", message: "Running in codex mode" });
      return this.executeCodex({ endpoint, input, options, onLog: log });
    }

    const error = new Error("Invalid mode; expected 'direct' or 'codex'");
    error.statusCode = 400;
    error.code = "INVALID_MODE";
    throw error;
  }

  async executeDirect({ endpoint, input, options, onLog }) {
    switch (endpoint) {
      case "audit":
        return seoDirectService.analyzeAudit({ url: input.url, options, onLog });
      case "technical":
        return seoDirectService.analyzeTechnical({ url: input.url, options, onLog });
      case "schema":
        return seoDirectService.analyzeSchema({ url: input.url, options, onLog });
      case "content":
        return seoDirectService.analyzeContent({ url: input.url, options, onLog });
      case "geo":
        return seoDirectService.analyzeGeo({ url: input.url, options, onLog });
      case "page":
        return seoDirectService.analyzePage({ url: input.url, options, onLog });
      case "sitemapAnalyze":
        return seoDirectService.analyzeSitemap({ url: input.url, options, onLog });
      case "sitemapGenerate":
        return seoDirectService.generateSitemap({ url: input.url, options, onLog });
      default: {
        const error = new Error("Unsupported endpoint");
        error.statusCode = 400;
        error.code = "UNSUPPORTED_ENDPOINT";
        throw error;
      }
    }
  }

  _buildCodexPrompt({ endpoint, input, options }) {
    const skill = ENDPOINT_TO_SKILL[endpoint] || "seo";

    const base = [
      `Use the installed Codex SEO skill $${skill}.`,
      "Run inside this repository context and perform the requested analysis.",
      "Return JSON only matching the required schema.",
      "Do not include markdown, code fences, or explanatory text outside JSON.",
    ];

    if (input.url) {
      base.push(`Target URL: ${input.url}`);
    }

    if (endpoint === "audit") {
      base.push(
        "Run a practical, best-effort audit focused on high-impact issues; do not attempt a deep full-site crawl."
      );
      base.push(
        "Prefer homepage + key technical checks and return concise findings/recommendations quickly."
      );
    }

    if (endpoint === "technical") {
      base.push("Focus on robots, sitemap, canonicals, redirects, headers, indexability, and rendering risks.");
    }

    if (endpoint === "schema") {
      base.push("Focus on structured data detection, warnings, and opportunities.");
    }

    if (endpoint === "content") {
      base.push("Focus on title/meta/headings/readability/coverage/trust signals.");
    }

    if (endpoint === "geo") {
      base.push("Separate hard findings from inferred GEO heuristics in metadata.");
    }

    if (endpoint === "sitemapAnalyze") {
      base.push("Locate sitemap and robots hints, then summarize validation findings.");
    }

    if (endpoint === "sitemapGenerate") {
      base.push("Generate standards-compliant sitemap output and include XML in metadata.sitemapXml.");
    }

    if (Object.keys(options || {}).length > 0) {
      base.push(`Options JSON: ${JSON.stringify(options)}`);
    }

    return base.join("\n");
  }

  _resolveCodexTimeoutMs(endpoint, options = {}) {
    if (Number.isFinite(options.timeoutMs) && options.timeoutMs > 0) {
      return options.timeoutMs;
    }
    if (endpoint === "audit") {
      return 600000;
    }
    return 360000;
  }

  async executeCodex({ endpoint, input, options, onLog }) {
    const prompt = this._buildCodexPrompt({ endpoint, input, options });
    onLog({ level: "info", message: "Dispatching audit prompt", metadata: { endpoint } });

    const timeoutMs = this._resolveCodexTimeoutMs(endpoint, options);
    let result;
    try {
      result = await codexService.runPrompt({
        endpoint,
        prompt,
        outputSchema: OUTPUT_SCHEMA,
        threadId: options.threadId || null,
        timeoutMs,
        onLog,
      });
    } catch (error) {
      const canRetry = error.code === "CODEX_TIMEOUT" && endpoint === "audit" && !options.timeoutMs;
      if (!canRetry) {
        throw error;
      }

      onLog({
        level: "warn",
        message: "Audit timed out; retrying with compact fallback prompt",
        metadata: { endpoint, timeoutMs },
      });

      const fallbackPrompt = [
        `Use the installed Codex SEO skill $${ENDPOINT_TO_SKILL.audit}.`,
        `Target URL: ${input.url}`,
        "Run a compact audit with maximum 10 findings and 8 recommendations.",
        "Focus only on critical/high technical SEO, schema presence, and core on-page issues.",
        "Return JSON only matching the required schema.",
      ].join("\n");

      result = await codexService.runPrompt({
        endpoint,
        prompt: fallbackPrompt,
        outputSchema: OUTPUT_SCHEMA,
        threadId: options.threadId || null,
        timeoutMs: 480000,
        onLog,
      });
    }

    onLog({ level: "info", message: "Parsing structured output" });
    const parsed = result.parsed;
    if (!parsed || typeof parsed !== "object") {
      const error = new Error("Codex returned malformed JSON");
      error.statusCode = 502;
      error.code = "MALFORMED_CODEX_OUTPUT";
      error.details = { finalResponse: result.raw.finalResponse };
      throw error;
    }

    return {
      summary: parsed.summary || "Codex task completed",
      findings: Array.isArray(parsed.findings) ? parsed.findings : [],
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
      severity: parsed.severity || "info",
      score: Number.isFinite(parsed.score) ? parsed.score : null,
      metadata: {
        ...(parsed.metadata || {}),
        threadId: result.threadId,
      },
      rawArtifacts: {},
      rawCodexOutput: result.raw,
    };
  }
}

module.exports = new SeoExecutionService();

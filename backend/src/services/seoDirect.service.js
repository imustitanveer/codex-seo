const fs = require("fs");
const path = require("path");
const { parseStringPromise } = require("xml2js");
const scriptRunner = require("./scriptRunner.service");
const env = require("../config/env");

const safeSlug = (value = "site") =>
  value
    .toLowerCase()
    .replace(/https?:\/\//g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "site";

const ensureTempDir = () => {
  fs.mkdirSync(env.tempOutputDir, { recursive: true });
};

const parseStatusFromStderr = (stderr = "") => {
  const match = stderr.match(/Status:\s*(\d{3})/i);
  return match ? Number(match[1]) : null;
};

const scoreToSeverity = (score) => {
  if (score >= 80) return "low";
  if (score >= 60) return "medium";
  if (score >= 40) return "high";
  return "critical";
};

class SeoDirectService {
  _emit(onLog, level, message, metadata) {
    if (typeof onLog === "function") {
      onLog({ level, message, metadata });
    }
  }

  async fetchAndParsePage(url, endpointLabel = "page", onLog) {
    this._emit(onLog, "info", "Fetching page HTML", { url, endpointLabel });
    ensureTempDir();
    const slug = safeSlug(url);
    const htmlPath = path.join(env.tempOutputDir, `${endpointLabel}-${slug}.html`);

    const fetchResult = await scriptRunner.run("fetch_page.py", [url, "--output", htmlPath]);
    this._emit(onLog, "info", "Parsing fetched HTML", { htmlPath });
    const parseResult = await scriptRunner.run("parse_html.py", [htmlPath, "--url", url, "--json"]);

    const parsed = parseResult.parsedJson || {};
    return {
      fetchResult,
      parseResult,
      htmlPath,
      parsed,
    };
  }

  async fetchSupportFiles(url, onLog) {
    this._emit(onLog, "info", "Fetching robots and sitemap", { url });
    ensureTempDir();
    const origin = new URL(url).origin;
    const slug = safeSlug(origin);
    const robotsPath = path.join(env.tempOutputDir, `robots-${slug}.txt`);
    const sitemapPath = path.join(env.tempOutputDir, `sitemap-${slug}.xml`);

    const robots = await scriptRunner.run("fetch_page.py", [`${origin}/robots.txt`, "--output", robotsPath]);
    const sitemap = await scriptRunner.run("fetch_page.py", [`${origin}/sitemap.xml`, "--output", sitemapPath]);
    const robotsStatus = parseStatusFromStderr(robots.stderr);
    const sitemapStatus = parseStatusFromStderr(sitemap.stderr);

    let sitemapParsed = null;
    try {
      const raw = fs.readFileSync(sitemapPath, "utf8");
      sitemapParsed = await parseStringPromise(raw);
    } catch (_error) {
      sitemapParsed = null;
    }

    return {
      origin,
      robots,
      sitemap,
      robotsPath,
      sitemapPath,
      sitemapParsed,
      robotsStatus,
      sitemapStatus,
    };
  }

  async getHeaders(url, onLog) {
    this._emit(onLog, "info", "Fetching response headers", { url });
    try {
      const response = await fetch(url, { redirect: "follow" });
      const interesting = [
        "content-security-policy",
        "strict-transport-security",
        "x-frame-options",
        "x-content-type-options",
        "referrer-policy",
        "permissions-policy",
        "server",
        "cache-control",
      ];
      const headers = {};
      for (const key of interesting) {
        const value = response.headers.get(key);
        if (value) {
          headers[key] = value;
        }
      }

      return {
        status: response.status,
        finalUrl: response.url,
        headers,
      };
    } catch (error) {
      return {
        status: null,
        finalUrl: null,
        headers: {},
        error: error.message,
      };
    }
  }

  _baseFindingsFromParsed(parsed) {
    const findings = [];

    if (!parsed.meta_description) {
      findings.push({ severity: "high", category: "on-page", message: "Missing meta description" });
    }

    const h1Count = Array.isArray(parsed.h1) ? parsed.h1.length : 0;
    if (h1Count !== 1) {
      findings.push({ severity: "medium", category: "content", message: `Expected 1 H1, found ${h1Count}` });
    }

    const images = Array.isArray(parsed.images) ? parsed.images : [];
    const missingAlt = images.filter((img) => !img.alt || !String(img.alt).trim()).length;
    if (missingAlt > 0) {
      findings.push({ severity: "medium", category: "images", message: `${missingAlt} images missing alt text` });
    }

    return findings;
  }

  async analyzeAudit({ url, onLog }) {
    const page = await this.fetchAndParsePage(url, "audit", onLog);
    const support = await this.fetchSupportFiles(url, onLog);
    const headers = await this.getHeaders(url, onLog);

    const findings = this._baseFindingsFromParsed(page.parsed);
    const recommendations = [];

    if (!headers.headers["content-security-policy"]) {
      findings.push({ severity: "medium", category: "technical", message: "Missing Content-Security-Policy header" });
      recommendations.push("Add CSP, HSTS, X-Frame-Options, and Referrer-Policy headers.");
    }

    recommendations.push("Add unique meta descriptions for all indexable pages.");
    recommendations.push("Normalize heading hierarchy and keep one primary H1 per page.");
    recommendations.push("Expand and validate structured data for key service pages.");

    const score = Math.max(35, 100 - findings.length * 7);

    return {
      summary: `Direct audit completed for ${url}`,
      findings,
      recommendations,
      severity: scoreToSeverity(score),
      score,
      metadata: {
        title: page.parsed.title || null,
        wordCount: page.parsed.word_count || 0,
        robotsStatus: support.robotsStatus,
        sitemapStatus: support.sitemapStatus,
      },
      rawArtifacts: {
        parsed: page.parsed,
        headers,
        support: {
          robots: support.robots,
          sitemap: support.sitemap,
          sitemapParsed: support.sitemapParsed,
        },
      },
    };
  }

  async analyzeTechnical({ url, onLog }) {
    const page = await this.fetchAndParsePage(url, "technical", onLog);
    const support = await this.fetchSupportFiles(url, onLog);
    const headers = await this.getHeaders(url, onLog);

    const findings = [];
    const recommendations = [];

    if (!page.parsed.canonical) {
      findings.push({ severity: "high", category: "technical", message: "Missing canonical tag" });
      recommendations.push("Add self-referencing canonical tags.");
    }

    if (support.robotsStatus !== 200) {
      findings.push({ severity: "high", category: "crawlability", message: "robots.txt fetch failed" });
    }

    if (support.sitemapStatus !== 200) {
      findings.push({ severity: "high", category: "crawlability", message: "sitemap fetch failed" });
    }

    const requiredSecurity = [
      "content-security-policy",
      "strict-transport-security",
      "x-frame-options",
      "x-content-type-options",
      "referrer-policy",
    ];
    const missingSecurity = requiredSecurity.filter((header) => !headers.headers[header]);
    if (missingSecurity.length > 0) {
      findings.push({
        severity: "medium",
        category: "security",
        message: `Missing security headers: ${missingSecurity.join(", ")}`,
      });
      recommendations.push("Configure missing security headers at server/CDN level.");
    }

    const score = Math.max(35, 95 - findings.length * 10);

    return {
      summary: `Technical analysis completed for ${url}`,
      findings,
      recommendations,
      severity: scoreToSeverity(score),
      score,
      metadata: {
        finalUrl: headers.finalUrl,
        status: headers.status,
      },
      rawArtifacts: {
        parsed: page.parsed,
        headers,
        robots: support.robots,
        sitemap: support.sitemap,
        robotsStatus: support.robotsStatus,
        sitemapStatus: support.sitemapStatus,
      },
    };
  }

  async analyzeSchema({ url, onLog }) {
    const page = await this.fetchAndParsePage(url, "schema", onLog);
    const schemaBlocks = Array.isArray(page.parsed.schema) ? page.parsed.schema : [];
    const findings = [];
    const recommendations = [];

    if (schemaBlocks.length === 0) {
      findings.push({ severity: "high", category: "schema", message: "No structured data detected" });
      recommendations.push("Add Organization/WebSite/WebPage structured data.");
    }

    if (schemaBlocks.length > 0) {
      recommendations.push("Validate schema blocks in Rich Results Test and Schema.org validator.");
    }

    const score = schemaBlocks.length > 0 ? 78 : 35;

    return {
      summary: `Schema analysis completed for ${url}`,
      findings,
      recommendations,
      severity: scoreToSeverity(score),
      score,
      metadata: {
        schemaCount: schemaBlocks.length,
      },
      rawArtifacts: {
        schema: schemaBlocks,
      },
    };
  }

  async analyzeContent({ url, onLog }) {
    const page = await this.fetchAndParsePage(url, "content", onLog);
    const parsed = page.parsed;
    const findings = this._baseFindingsFromParsed(parsed);
    const recommendations = [];

    if (!parsed.title || parsed.title.length < 30) {
      findings.push({ severity: "high", category: "content", message: "Title tag is missing or too short" });
      recommendations.push("Expand title tag with primary intent keyword while preserving brand.");
    }

    if ((parsed.word_count || 0) < 300) {
      findings.push({ severity: "medium", category: "content", message: "Low visible word count" });
      recommendations.push("Increase topical depth and evidence-based copy coverage.");
    }

    recommendations.push("Add author, update date, and trust signals where relevant.");

    const score = Math.max(35, 90 - findings.length * 9);

    return {
      summary: `Content analysis completed for ${url}`,
      findings,
      recommendations,
      severity: scoreToSeverity(score),
      score,
      metadata: {
        titleLength: parsed.title ? parsed.title.length : 0,
        wordCount: parsed.word_count || 0,
      },
      rawArtifacts: {
        parsed,
      },
    };
  }

  async analyzeGeo({ url, onLog }) {
    const page = await this.fetchAndParsePage(url, "geo", onLog);
    const support = await this.fetchSupportFiles(url, onLog);
    const parsed = page.parsed;

    const hardFindings = [];
    const heuristicFindings = [];
    const recommendations = [];

    if (!parsed.schema || parsed.schema.length === 0) {
      hardFindings.push({ severity: "high", category: "geo", message: "No schema support for AI parsers" });
    }

    if (!parsed.meta_description) {
      hardFindings.push({ severity: "medium", category: "geo", message: "Missing concise summary meta description" });
    }

    const robotsText = fs.existsSync(support.robotsPath)
      ? fs.readFileSync(support.robotsPath, "utf8")
      : "";
    if (!/GPTBot|ChatGPT-User|PerplexityBot|ClaudeBot/i.test(robotsText)) {
      heuristicFindings.push({
        severity: "low",
        category: "geo",
        message: "No explicit AI crawler policy found in robots.txt",
      });
    }

    recommendations.push("Add concise answer-first sections and cite sources for key claims.");
    recommendations.push("Ensure Organization/Person entities are explicit in schema graph.");
    recommendations.push("Define intentional AI crawler policy in robots.txt.");

    const findings = [...hardFindings, ...heuristicFindings];
    const score = Math.max(35, 88 - findings.length * 10);

    return {
      summary: `GEO analysis completed for ${url}`,
      findings,
      recommendations,
      severity: scoreToSeverity(score),
      score,
      metadata: {
        hardFindings: hardFindings.length,
        heuristicFindings: heuristicFindings.length,
      },
      rawArtifacts: {
        parsed,
        robotsPreview: robotsText.slice(0, 1200),
      },
    };
  }

  async analyzePage({ url, onLog }) {
    const page = await this.fetchAndParsePage(url, "page", onLog);
    const parsed = page.parsed;
    const findings = this._baseFindingsFromParsed(parsed);
    const recommendations = [
      "Optimize title/meta for page-specific intent.",
      "Keep one primary H1 and semantic section hierarchy.",
      "Ensure image alt text is descriptive and non-repetitive.",
    ];

    const score = Math.max(35, 92 - findings.length * 9);

    return {
      summary: `Page analysis completed for ${url}`,
      findings,
      recommendations,
      severity: scoreToSeverity(score),
      score,
      metadata: {
        title: parsed.title || null,
        internalLinks: parsed.links?.internal?.length || 0,
        externalLinks: parsed.links?.external?.length || 0,
      },
      rawArtifacts: {
        parsed,
      },
    };
  }

  async analyzeSitemap({ url, options = {}, onLog }) {
    const target = url || options.origin;
    const support = await this.fetchSupportFiles(target, onLog);

    const findings = [];
    const recommendations = [];
    const root = support.sitemapParsed || {};

    const hasIndex = Boolean(root.sitemapindex);
    const hasUrlSet = Boolean(root.urlset);

    if (!hasIndex && !hasUrlSet) {
      findings.push({ severity: "high", category: "sitemap", message: "Sitemap content not parseable as XML sitemap" });
    }

    if (hasIndex) {
      recommendations.push("Validate each child sitemap URL for status and coverage.");
    }

    if (support.robotsStatus !== 200) {
      findings.push({ severity: "medium", category: "sitemap", message: "Could not fetch robots.txt for sitemap hints" });
    }

    const score = Math.max(35, 90 - findings.length * 12);

    return {
      summary: `Sitemap analysis completed for ${target}`,
      findings,
      recommendations,
      severity: scoreToSeverity(score),
      score,
      metadata: {
        robotsStatusCode: support.robotsStatus,
        sitemapStatusCode: support.sitemapStatus,
        sitemapType: hasIndex ? "index" : hasUrlSet ? "urlset" : "unknown",
      },
      rawArtifacts: {
        robots: support.robots,
        sitemap: support.sitemap,
        sitemapParsed: support.sitemapParsed,
      },
    };
  }

  async generateSitemap({ url, options = {}, onLog }) {
    const origin = url ? new URL(url).origin : options.origin;
    const urls = Array.isArray(options.urls) ? options.urls : [];

    if (!origin || urls.length === 0) {
      const error = new Error("origin/url and options.urls are required for sitemap generation");
      error.statusCode = 400;
      error.code = "INVALID_SITEMAP_GENERATE_INPUT";
      throw error;
    }

    this._emit(onLog, "info", "Generating sitemap payload", { origin, urlCount: urls.length });

    const normalizedUrls = urls
      .filter((item) => typeof item === "string" && item.trim())
      .map((item) => {
        if (/^https?:\/\//i.test(item)) return item;
        return `${origin.replace(/\/$/, "")}/${item.replace(/^\//, "")}`;
      });

    const date = new Date().toISOString().slice(0, 10);
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...normalizedUrls.map((loc) => `  <url><loc>${loc}</loc><lastmod>${date}</lastmod></url>`),
      "</urlset>",
    ].join("\n");

    return {
      summary: `Generated sitemap payload with ${normalizedUrls.length} URLs`,
      findings: [],
      recommendations: ["Validate generated XML and host at /sitemap.xml, then submit in Search Console."],
      severity: "low",
      score: 85,
      metadata: {
        urlCount: normalizedUrls.length,
      },
      rawArtifacts: {
        sitemapXml: xml,
        urls: normalizedUrls,
      },
    };
  }
}

module.exports = new SeoDirectService();

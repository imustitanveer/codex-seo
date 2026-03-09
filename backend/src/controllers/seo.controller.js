const scriptRunner = require("../services/scriptRunner.service");
const seoExecutionService = require("../services/seoExecution.service");
const reportFormatter = require("../services/reportFormatter.service");
const jobService = require("../services/job.service");
const jobRunner = require("../services/jobRunner.service");
const { successResponse } = require("../utils/apiResponse");

const getScripts = (_req, res) => {
  res.status(200).json(
    successResponse("Available SEO scripts", {
      scripts: scriptRunner.listScripts(),
    })
  );
};

const runScript = async (req, res, next) => {
  try {
    const { script, args = [] } = req.body || {};

    if (!script || typeof script !== "string") {
      const error = new Error("Field 'script' is required and must be a string");
      error.statusCode = 400;
      error.code = "INVALID_SCRIPT_PARAM";
      throw error;
    }

    if (!Array.isArray(args) || args.some((item) => typeof item !== "string")) {
      const error = new Error("Field 'args' must be an array of strings");
      error.statusCode = 400;
      error.code = "INVALID_ARGS_PARAM";
      throw error;
    }

    const result = await scriptRunner.run(script, args);
    res.status(200).json(successResponse("Script executed", result));
  } catch (error) {
    next(error);
  }
};

const executeEndpoint =
  (endpoint, { alwaysAsync = false } = {}) =>
  async (req, res, next) => {
  const payload = req.validatedBody || req.body || {};

  const task = async () => {
    const execResult = await seoExecutionService.execute({
      endpoint,
      mode: payload.mode,
      input: payload,
      options: payload.options || {},
    });

    return reportFormatter.success({
      mode: payload.mode,
      endpoint,
      input: payload,
      summary: execResult.summary,
      findings: execResult.findings,
      recommendations: execResult.recommendations,
      severity: execResult.severity,
      score: execResult.score,
      metadata: execResult.metadata,
      rawArtifacts: execResult.rawArtifacts || {},
      rawCodexOutput: execResult.rawCodexOutput || null,
      errors: [],
    });
  };

  try {
    if (alwaysAsync || payload.createJob) {
      const job = await jobService.createJob({
        endpoint,
        mode: payload.mode,
        input: payload,
      });

      await jobRunner.enqueue(job.jobId);

      return res.status(202).json({
        success: true,
        jobId: job.jobId,
        status: job.status,
        message: "SEO job queued for asynchronous processing",
        endpoint,
        mode: payload.mode,
        timestamp: new Date().toISOString(),
      });
    }

    const result = await task();
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getScripts,
  runScript,
  audit: executeEndpoint("audit", { alwaysAsync: true }),
  technical: executeEndpoint("technical"),
  schema: executeEndpoint("schema"),
  content: executeEndpoint("content"),
  geo: executeEndpoint("geo"),
  page: executeEndpoint("page"),
  sitemapAnalyze: executeEndpoint("sitemapAnalyze"),
  sitemapGenerate: executeEndpoint("sitemapGenerate"),
};

const scriptRunner = require("../services/scriptRunner.service");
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

const executeEndpoint = (endpoint) => async (req, res, next) => {
  const payload = req.validatedBody || req.body || {};

  try {
    const job = await jobService.createJob({
      endpoint,
      mode: payload.mode,
      input: payload,
      userId: req.user?.id || null,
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
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getScripts,
  runScript,
  audit: executeEndpoint("audit"),
  technical: executeEndpoint("technical"),
  schema: executeEndpoint("schema"),
  content: executeEndpoint("content"),
  geo: executeEndpoint("geo"),
  page: executeEndpoint("page"),
  sitemapAnalyze: executeEndpoint("sitemapAnalyze"),
  sitemapGenerate: executeEndpoint("sitemapGenerate"),
};

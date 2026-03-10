const jobService = require("./job.service");
const seoExecutionService = require("./seoExecution.service");
const reportFormatter = require("./reportFormatter.service");
const logger = require("../config/logger");

class JobRunnerService {
  constructor() {
    this.processing = false;
  }

  async enqueue(jobId) {
    await jobService.appendLog(jobId, "info", "Job queued for background processing");
    setImmediate(() => {
      this._processQueue().catch((error) => {
        logger.error({ err: error }, "Job queue processing failed");
      });
    });
  }

  async _processQueue() {
    if (this.processing) {
      return;
    }
    this.processing = true;

    try {
      while (true) {
        const job = await jobService.claimNextQueuedJob();
        if (!job) {
          break;
        }
        await this._runJob(job);
      }
    } finally {
      this.processing = false;
    }
  }

  async _runJob(job) {
    const log = (level, message, metadata) => jobService.appendLog(job.jobId, level, message, metadata);

    try {
      await log("info", "Dispatching SEO execution", {
        endpoint: job.endpoint,
        mode: job.mode,
      });

      const execution = await seoExecutionService.execute({
        endpoint: job.endpoint,
        mode: job.mode,
        input: job.input,
        options: job.input?.options || {},
        onLog: (entry) =>
          log(entry.level || "info", entry.message || "Execution update", entry.metadata || undefined),
      });

      const resultJson = reportFormatter.success({
        mode: job.mode,
        endpoint: job.endpoint,
        input: job.input,
        summary: execution.summary,
        findings: execution.findings,
        recommendations: execution.recommendations,
        severity: execution.severity,
        score: execution.score,
        metadata: execution.metadata,
        rawArtifacts: execution.rawArtifacts || {},
        rawCodexOutput: execution.rawCodexOutput || null,
        errors: [],
      });
      const resultMarkdown = reportFormatter.toMarkdown(resultJson, {
        status: "completed",
        createdAt: job.createdAt,
        startedAt: job.startedAt,
        finishedAt: new Date().toISOString(),
      });

      await log("info", "Saving final result");
      await jobService.completeJob(job.jobId, {
        resultJson,
        resultMarkdown,
        rawCodexOutput: execution.rawCodexOutput || null,
      });
    } catch (error) {
      await jobService.failJob(job.jobId, error);
    }
  }
}

module.exports = new JobRunnerService();

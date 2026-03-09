const mongoose = require("mongoose");
const SeoJob = require("../models/seoJob.model");

class JobService {
  _serialize(jobDoc) {
    if (!jobDoc) return null;
    const job = typeof jobDoc.toObject === "function" ? jobDoc.toObject() : jobDoc;
    return {
      jobId: String(job._id),
      status: job.status,
      endpoint: job.endpoint,
      mode: job.mode,
      userId: job.userId ? String(job.userId) : null,
      input: job.input,
      logs: Array.isArray(job.logs) ? job.logs : [],
      resultJson: job.resultJson || null,
      resultMarkdown: job.resultMarkdown || null,
      rawCodexOutput: job.rawCodexOutput || null,
      error: job.error || null,
      startedAt: job.startedAt || null,
      finishedAt: job.finishedAt || null,
      createdAt: job.createdAt || null,
      updatedAt: job.updatedAt || null,
    };
  }

  async createJob({ endpoint, mode, input, userId = null }) {
    const job = await SeoJob.create({
      endpoint,
      mode,
      userId,
      input,
      status: "queued",
      logs: [],
    });
    await this.appendLog(job._id, "info", "Job created");
    return this._serialize(job);
  }

  async getJob(id) {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }
    const job = await SeoJob.findById(id).lean();
    return this._serialize(job);
  }

  async listJobs({ userId, status, endpoint, limit = 50 }) {
    const query = {};
    if (userId && mongoose.isValidObjectId(userId)) {
      query.userId = userId;
    }
    if (status) {
      query.status = status;
    }
    if (endpoint) {
      query.endpoint = endpoint;
    }

    const safeLimit = Math.max(1, Math.min(Number(limit) || 50, 200));
    const jobs = await SeoJob.find(query).sort({ createdAt: -1 }).limit(safeLimit).lean();
    return jobs.map((job) => this._serialize(job));
  }

  async appendLog(id, level, message, metadata) {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }
    return SeoJob.findByIdAndUpdate(
      id,
      {
        $push: {
          logs: {
            timestamp: new Date(),
            level,
            message,
            ...(metadata !== undefined ? { metadata } : {}),
          },
        },
      },
      { new: true }
    )
      .lean()
      .then((job) => this._serialize(job));
  }

  async claimNextQueuedJob() {
    const job = await SeoJob.findOneAndUpdate(
      { status: "queued" },
      {
        $set: {
          status: "running",
          startedAt: new Date(),
        },
        $push: {
          logs: {
            timestamp: new Date(),
            level: "info",
            message: "Job started",
          },
        },
      },
      {
        sort: { createdAt: 1 },
        new: true,
      }
    ).lean();

    return this._serialize(job);
  }

  async completeJob(id, { resultJson, resultMarkdown, rawCodexOutput = null }) {
    const job = await SeoJob.findByIdAndUpdate(
      id,
      {
        $set: {
          status: "completed",
          resultJson,
          resultMarkdown,
          rawCodexOutput,
          error: null,
          finishedAt: new Date(),
        },
        $push: {
          logs: {
            timestamp: new Date(),
            level: "info",
            message: "Job completed",
          },
        },
      },
      { new: true }
    ).lean();
    return this._serialize(job);
  }

  async failJob(id, error) {
    const normalizedError = {
      message: error.message || "Job execution failed",
      code: error.code || "JOB_FAILED",
      details: error.details || null,
    };

    const job = await SeoJob.findByIdAndUpdate(
      id,
      {
        $set: {
          status: "failed",
          error: normalizedError,
          finishedAt: new Date(),
        },
        $push: {
          logs: {
            timestamp: new Date(),
            level: "error",
            message: "Job failed",
            metadata: normalizedError,
          },
        },
      },
      { new: true }
    ).lean();
    return this._serialize(job);
  }
}

module.exports = new JobService();

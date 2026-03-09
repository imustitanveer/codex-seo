const jobService = require("../services/job.service");

const listJobs = async (req, res, next) => {
  try {
    const jobs = await jobService.listJobs({
      userId: req.user?.id || null,
      status: req.query.status,
      endpoint: req.query.endpoint,
      limit: req.query.limit,
    });

    res.status(200).json({
      success: true,
      jobs,
      count: jobs.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

const getJob = async (req, res, next) => {
  try {
    const job = await jobService.getJob(req.params.id);
    if (!job) {
      const error = new Error("Job not found");
      error.statusCode = 404;
      error.code = "JOB_NOT_FOUND";
      throw error;
    }

    res.status(200).json({
      success: true,
      job: {
        ...job,
        timestamps: {
          startedAt: job.startedAt,
          finishedAt: job.finishedAt,
          createdAt: job.createdAt,
          updatedAt: job.updatedAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listJobs,
  getJob,
};

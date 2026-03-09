const jobService = require("../services/job.service");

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
      ...job,
      timestamps: {
        startedAt: job.startedAt,
        finishedAt: job.finishedAt,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJob,
};

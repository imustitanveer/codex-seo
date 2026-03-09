const logger = require("../config/logger");
const { errorResponse } = require("../utils/apiResponse");

const notFoundHandler = (req, res) => {
  res.status(404).json(
    errorResponse("Route not found", {
      code: "ROUTE_NOT_FOUND",
      path: req.originalUrl,
    })
  );
};

const errorHandler = (err, req, res, next) => {
  logger.error(
    {
      err,
      path: req.originalUrl,
      method: req.method,
    },
    "Unhandled API error"
  );

  if (res.headersSent) {
    return next(err);
  }

  const status = err.statusCode || 500;
  const code = err.code || "INTERNAL_ERROR";
  const isMulterSize = code === "LIMIT_FILE_SIZE";
  res.status(status).json(
    errorResponse(
      isMulterSize ? "Uploaded file exceeds size limit" : err.message || "Internal server error",
      {
        code: isMulterSize ? "UPLOAD_FILE_TOO_LARGE" : code,
        details: err.details || null,
      }
    )
  );
};

module.exports = {
  errorHandler,
  notFoundHandler,
};

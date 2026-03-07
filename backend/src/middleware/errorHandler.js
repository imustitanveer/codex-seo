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
  res.status(status).json(
    errorResponse(err.message || "Internal server error", {
      code: err.code || "INTERNAL_ERROR",
      details: err.details || null,
    })
  );
};

module.exports = {
  errorHandler,
  notFoundHandler,
};

const successResponse = (message, data = null, meta = null) => ({
  success: true,
  message,
  data,
  meta,
  timestamp: new Date().toISOString(),
});

const errorResponse = (message, error = null, meta = null) => ({
  success: false,
  message,
  error,
  meta,
  timestamp: new Date().toISOString(),
});

module.exports = {
  successResponse,
  errorResponse,
};

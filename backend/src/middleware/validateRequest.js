const validateRequest = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body || {});
  if (!result.success) {
    const error = new Error("Request validation failed");
    error.statusCode = 400;
    error.code = "VALIDATION_ERROR";
    error.details = result.error.flatten();
    return next(error);
  }

  req.validatedBody = result.data;
  return next();
};

module.exports = validateRequest;

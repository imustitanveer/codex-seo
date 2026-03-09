const authService = require("../services/auth.service");

const requireAuth = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      const error = new Error("Missing Bearer token");
      error.statusCode = 401;
      error.code = "UNAUTHORIZED";
      throw error;
    }

    const token = authHeader.slice("Bearer ".length).trim();
    const payload = authService.verifyToken(token);

    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  requireAuth,
};

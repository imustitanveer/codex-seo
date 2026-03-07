const { successResponse } = require("../utils/apiResponse");

const healthCheck = (req, res) => {
  res.status(200).json(
    successResponse("OK", {
      status: "healthy",
      uptimeSeconds: Math.round(process.uptime()),
    })
  );
};

module.exports = {
  healthCheck,
};

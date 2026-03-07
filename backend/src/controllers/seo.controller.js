const pythonRunnerService = require("../services/pythonRunner.service");
const { successResponse } = require("../utils/apiResponse");

const getScripts = (req, res) => {
  res.status(200).json(
    successResponse("Available SEO scripts", {
      scripts: pythonRunnerService.listScripts(),
    })
  );
};

const runScript = async (req, res, next) => {
  try {
    const { script, args = [] } = req.body || {};

    if (!script || typeof script !== "string") {
      const error = new Error("Field 'script' is required and must be a string");
      error.statusCode = 400;
      error.code = "INVALID_SCRIPT_PARAM";
      throw error;
    }

    if (!Array.isArray(args) || args.some((item) => typeof item !== "string")) {
      const error = new Error("Field 'args' must be an array of strings");
      error.statusCode = 400;
      error.code = "INVALID_ARGS_PARAM";
      throw error;
    }

    const result = await pythonRunnerService.run(script, args);

    res.status(200).json(successResponse("Script executed", result));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getScripts,
  runScript,
};

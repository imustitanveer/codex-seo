const path = require("path");
const dotenv = require("dotenv");

dotenv.config();

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: toNumber(process.env.PORT, 3000),
  logLevel: process.env.LOG_LEVEL || "info",
  pythonBin: process.env.PYTHON_BIN || "python3",
  pythonScriptTimeoutMs: toNumber(process.env.PYTHON_SCRIPT_TIMEOUT_MS, 45000),
  skillScriptsDir: path.resolve(
    __dirname,
    "../../",
    process.env.SKILL_SCRIPTS_DIR || "../skills/seo-audit/scripts"
  ),
};

module.exports = env;

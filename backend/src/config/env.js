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
  codexTimeoutMs: toNumber(process.env.CODEX_TIMEOUT_MS, 300000),
  codexModel: process.env.CODEX_MODEL || undefined,
  codexApprovalPolicy: process.env.CODEX_APPROVAL_POLICY || "never",
  codexSandboxMode: process.env.CODEX_SANDBOX_MODE || "workspace-write",
  codexNetworkAccessEnabled: (process.env.CODEX_NETWORK_ACCESS_ENABLED || "true") === "true",
  mongodbUri: process.env.MONGODB_URI || "mongodb://localhost:27017/",
  mongodbDbName: process.env.MONGODB_DB_NAME || "codex_seo_backend",
  mongodbServerSelectionTimeoutMs: toNumber(process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS, 5000),
  codexWorkingDirectory: path.resolve(
    __dirname,
    "../../",
    process.env.CODEX_WORKING_DIRECTORY || ".."
  ),
  skillScriptsDir: path.resolve(
    __dirname,
    "../../",
    process.env.SKILL_SCRIPTS_DIR || "../skills/seo-audit/scripts"
  ),
  tempOutputDir: path.resolve(__dirname, "../../", process.env.TEMP_OUTPUT_DIR || "../tmp/api"),
};

module.exports = env;

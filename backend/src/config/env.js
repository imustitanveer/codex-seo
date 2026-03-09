const path = require("path");
const dotenv = require("dotenv");

dotenv.config();

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toList = (value, fallback = []) => {
  if (!value || typeof value !== "string") {
    return fallback;
  }
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: toNumber(process.env.PORT, 3000),
  logLevel: process.env.LOG_LEVEL || "info",
  corsAllowedOrigins: toList(process.env.CORS_ALLOWED_ORIGINS, ["http://localhost:3001"]),
  jwtSecret: process.env.JWT_SECRET || "change-me-in-production",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  bcryptRounds: toNumber(process.env.BCRYPT_ROUNDS, 12),
  passwordResetTtlMs: toNumber(process.env.PASSWORD_RESET_TTL_MS, 3600000),
  uploadsDir: process.env.UPLOADS_DIR || "../uploads",
  profilePictureMaxBytes: toNumber(process.env.PROFILE_PICTURE_MAX_BYTES, 2 * 1024 * 1024),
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

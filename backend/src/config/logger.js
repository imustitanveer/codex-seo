const pino = require("pino");
const env = require("./env");

const logger = pino({
  level: env.logLevel,
  base: {
    service: "codex-seo-backend",
    env: env.nodeEnv,
  },
});

module.exports = logger;

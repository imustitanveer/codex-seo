const app = require("./app");
const env = require("./config/env");
const logger = require("./config/logger");

const server = app.listen(env.port, () => {
  logger.info({ port: env.port }, "Backend server started");
});

server.on("error", (error) => {
  logger.error({ err: error }, "Server failed to start");
  process.exit(1);
});

const shutdown = (signal) => {
  logger.info({ signal }, "Shutting down server");
  server.close((error) => {
    if (error) {
      logger.error({ err: error }, "Error during shutdown");
      process.exit(1);
    }
    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

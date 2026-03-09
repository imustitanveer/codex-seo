const app = require("./app");
const env = require("./config/env");
const logger = require("./config/logger");
const { connectMongo, disconnectMongo } = require("./services/mongo.service");

let server = null;

const shutdown = async (signal) => {
  logger.info({ signal }, "Shutting down server");
  if (!server) {
    await disconnectMongo();
    process.exit(0);
  }

  server.close(async (error) => {
    if (error) {
      logger.error({ err: error }, "Error during shutdown");
      process.exit(1);
    }

    await disconnectMongo();
    process.exit(0);
  });
};

const start = async () => {
  await connectMongo();

  server = app.listen(env.port, () => {
    logger.info({ port: env.port }, "Backend server started");
  });

  server.on("error", (error) => {
    logger.error({ err: error }, "Server failed to start");
    process.exit(1);
  });
};

start().catch((error) => {
  logger.error({ err: error }, "Server bootstrap failed");
  process.exit(1);
});

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

const express = require("express");
const pinoHttp = require("pino-http");
const logger = require("./config/logger");
const apiRoutes = require("./routes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(
  pinoHttp({
    logger,
  })
);

app.use("/api", apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

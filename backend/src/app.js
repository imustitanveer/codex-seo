const express = require("express");
const path = require("path");
const cors = require("cors");
const pinoHttp = require("pino-http");
const logger = require("./config/logger");
const env = require("./config/env");
const apiRoutes = require("./routes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }
      if (env.corsAllowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const error = new Error("CORS origin not allowed");
      error.statusCode = 403;
      error.code = "CORS_ORIGIN_NOT_ALLOWED";
      return callback(error);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(
  pinoHttp({
    logger,
  })
);

app.use(
  "/uploads",
  express.static(path.resolve(__dirname, "../", env.uploadsDir), {
    index: false,
    fallthrough: true,
  })
);

app.use("/api", apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

const mongoose = require("mongoose");
const env = require("../config/env");
const logger = require("../config/logger");

let connectPromise = null;

const connectMongo = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = mongoose
    .connect(env.mongodbUri, {
      dbName: env.mongodbDbName,
      serverSelectionTimeoutMS: env.mongodbServerSelectionTimeoutMs,
    })
    .then((conn) => {
      logger.info(
        {
          mongodbUri: env.mongodbUri,
          mongodbDbName: env.mongodbDbName,
        },
        "MongoDB connected"
      );
      return conn.connection;
    })
    .catch((error) => {
      connectPromise = null;
      const wrapped = new Error("Failed to connect to MongoDB");
      wrapped.statusCode = 500;
      wrapped.code = "MONGODB_CONNECTION_FAILED";
      wrapped.details = {
        message: error.message,
        mongodbUri: env.mongodbUri,
        mongodbDbName: env.mongodbDbName,
      };
      throw wrapped;
    });

  return connectPromise;
};

const disconnectMongo = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

module.exports = {
  connectMongo,
  disconnectMongo,
};

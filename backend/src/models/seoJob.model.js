const mongoose = require("mongoose");

const jobLogSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    level: {
      type: String,
      enum: ["info", "warn", "error"],
      default: "info",
    },
    message: { type: String, required: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: undefined },
  },
  { _id: false }
);

const seoJobSchema = new mongoose.Schema(
  {
    endpoint: { type: String, required: true },
    mode: { type: String, enum: ["direct", "codex"], required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    input: { type: mongoose.Schema.Types.Mixed, required: true },
    status: {
      type: String,
      enum: ["queued", "running", "completed", "failed"],
      default: "queued",
      index: true,
    },
    logs: { type: [jobLogSchema], default: [] },
    resultJson: { type: mongoose.Schema.Types.Mixed, default: null },
    resultMarkdown: { type: String, default: null },
    rawCodexOutput: { type: mongoose.Schema.Types.Mixed, default: null },
    error: { type: mongoose.Schema.Types.Mixed, default: null },
    startedAt: { type: Date, default: null },
    finishedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    collection: "jobs",
  }
);

module.exports = mongoose.model("SeoJob", seoJobSchema);

const express = require("express");
const healthRoutes = require("./health.routes");
const authRoutes = require("./auth.routes");
const seoRoutes = require("./seo.routes");
const jobsRoutes = require("./jobs.routes");

const router = express.Router();

router.use("/", healthRoutes);
router.use("/auth", authRoutes);
router.use("/seo", seoRoutes);
router.use("/jobs", jobsRoutes);

module.exports = router;

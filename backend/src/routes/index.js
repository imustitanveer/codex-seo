const express = require("express");
const healthRoutes = require("./health.routes");
const seoRoutes = require("./seo.routes");
const jobsRoutes = require("./jobs.routes");

const router = express.Router();

router.use("/", healthRoutes);
router.use("/seo", seoRoutes);
router.use("/jobs", jobsRoutes);

module.exports = router;

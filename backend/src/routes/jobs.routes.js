const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { listJobs, getJob } = require("../controllers/jobs.controller");

const router = express.Router();

router.get("/", requireAuth, listJobs);
router.get("/:id", getJob);

module.exports = router;

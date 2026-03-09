const express = require("express");
const { getJob } = require("../controllers/jobs.controller");

const router = express.Router();

router.get("/:id", getJob);

module.exports = router;

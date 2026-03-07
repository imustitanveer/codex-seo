const express = require("express");
const { getScripts, runScript } = require("../controllers/seo.controller");

const router = express.Router();

router.get("/scripts", getScripts);
router.post("/run-script", runScript);

module.exports = router;

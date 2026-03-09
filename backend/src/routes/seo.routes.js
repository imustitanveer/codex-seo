const express = require("express");
const validateRequest = require("../middleware/validateRequest");
const { requireAuth } = require("../middleware/auth.middleware");
const { withUrlSchema, sitemapGenerateSchema } = require("../utils/seoRequestSchemas");
const {
  getScripts,
  runScript,
  audit,
  technical,
  schema,
  content,
  geo,
  page,
  sitemapAnalyze,
  sitemapGenerate,
} = require("../controllers/seo.controller");

const router = express.Router();

// Backward-compatible generic script routes.
router.get("/scripts", getScripts);
router.post("/run-script", runScript);

router.use(requireAuth);

router.post("/audit", validateRequest(withUrlSchema), audit);
router.post("/technical", validateRequest(withUrlSchema), technical);
router.post("/schema", validateRequest(withUrlSchema), schema);
router.post("/content", validateRequest(withUrlSchema), content);
router.post("/geo", validateRequest(withUrlSchema), geo);
router.post("/page", validateRequest(withUrlSchema), page);
router.post("/sitemap/analyze", validateRequest(withUrlSchema), sitemapAnalyze);
router.post("/sitemap/generate", validateRequest(sitemapGenerateSchema), sitemapGenerate);

module.exports = router;

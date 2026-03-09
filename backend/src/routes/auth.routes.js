const express = require("express");
const validateRequest = require("../middleware/validateRequest");
const { requireAuth } = require("../middleware/auth.middleware");
const { uploadProfilePicture } = require("../middleware/upload.middleware");
const {
  signupSchema,
  signinSchema,
  resetPasswordRequestSchema,
  resetPasswordConfirmSchema,
  updateMeSchema,
} = require("../utils/authRequestSchemas");
const {
  signup,
  signin,
  requestResetPassword,
  confirmResetPassword,
  getMe,
  updateMe,
  uploadMePfp,
} = require("../controllers/auth.controller");

const router = express.Router();

router.post("/signup", validateRequest(signupSchema), signup);
router.post("/signin", validateRequest(signinSchema), signin);
router.post("/reset-password/request", validateRequest(resetPasswordRequestSchema), requestResetPassword);
router.post("/reset-password/confirm", validateRequest(resetPasswordConfirmSchema), confirmResetPassword);

router.get("/me", requireAuth, getMe);
router.patch("/me", requireAuth, validateRequest(updateMeSchema), updateMe);
router.patch("/me/pfp", requireAuth, uploadProfilePicture, uploadMePfp);

module.exports = router;

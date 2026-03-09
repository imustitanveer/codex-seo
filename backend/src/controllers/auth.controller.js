const authService = require("../services/auth.service");
const env = require("../config/env");
const { successResponse } = require("../utils/apiResponse");

const signup = async (req, res, next) => {
  try {
    const payload = req.validatedBody || req.body;
    const result = await authService.signup(payload);
    res.status(201).json(
      successResponse("Signup successful", {
        token: result.token,
        user: result.user,
      })
    );
  } catch (error) {
    next(error);
  }
};

const signin = async (req, res, next) => {
  try {
    const payload = req.validatedBody || req.body;
    const result = await authService.signin(payload);
    res.status(200).json(
      successResponse("Signin successful", {
        token: result.token,
        user: result.user,
      })
    );
  } catch (error) {
    next(error);
  }
};

const requestResetPassword = async (req, res, next) => {
  try {
    const payload = req.validatedBody || req.body;
    const result = await authService.requestPasswordReset(payload);

    const data = {
      delivered: result.delivered,
      message:
        "If the email exists, a password reset token has been generated for delivery.",
    };

    if (env.nodeEnv !== "production" && result.resetToken) {
      data.devResetToken = result.resetToken;
      data.expiresAt = result.expiresAt;
    }

    res.status(200).json(successResponse("Password reset requested", data));
  } catch (error) {
    next(error);
  }
};

const confirmResetPassword = async (req, res, next) => {
  try {
    const payload = req.validatedBody || req.body;
    await authService.confirmPasswordReset(payload);
    res.status(200).json(successResponse("Password reset successful"));
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user.id);
    res.status(200).json(successResponse("Profile fetched", { user }));
  } catch (error) {
    next(error);
  }
};

const updateMe = async (req, res, next) => {
  try {
    const payload = req.validatedBody || req.body;
    const user = await authService.updateMe(req.user.id, payload);
    res.status(200).json(successResponse("Profile updated", { user }));
  } catch (error) {
    next(error);
  }
};

const uploadMePfp = async (req, res, next) => {
  try {
    if (!req.file) {
      const error = new Error("File field 'pfp' is required");
      error.statusCode = 400;
      error.code = "MISSING_PROFILE_PICTURE";
      throw error;
    }

    const relativePath = `/uploads/profile-pictures/${req.file.filename}`;
    const user = await authService.updateProfilePicture(req.user.id, relativePath);
    res.status(200).json(
      successResponse("Profile picture updated", {
        user,
        file: {
          filename: req.file.filename,
          mimeType: req.file.mimetype,
          size: req.file.size,
          path: relativePath,
        },
      })
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  signin,
  requestResetPassword,
  confirmResetPassword,
  getMe,
  updateMe,
  uploadMePfp,
};

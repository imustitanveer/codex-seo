const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const PasswordResetToken = require("../models/passwordResetToken.model");
const env = require("../config/env");

const toSafeUser = (userDoc) => ({
  id: String(userDoc._id),
  name: userDoc.name,
  email: userDoc.email,
  role: userDoc.role,
  profilePicture: userDoc.profilePicture || null,
  bio: userDoc.bio || null,
  createdAt: userDoc.createdAt,
  updatedAt: userDoc.updatedAt,
});

class AuthService {
  _signAccessToken(user) {
    return jwt.sign(
      {
        sub: String(user._id),
        email: user.email,
        role: user.role,
      },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );
  }

  async signup({ name, email, password }) {
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      const error = new Error("Email already registered");
      error.statusCode = 409;
      error.code = "EMAIL_ALREADY_EXISTS";
      throw error;
    }

    const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
    const user = await User.create({ name, email, passwordHash });
    const token = this._signAccessToken(user);
    return {
      token,
      user: toSafeUser(user),
    };
  }

  async signin({ email, password }) {
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      error.code = "INVALID_CREDENTIALS";
      throw error;
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      error.code = "INVALID_CREDENTIALS";
      throw error;
    }

    const token = this._signAccessToken(user);
    return {
      token,
      user: toSafeUser(user),
    };
  }

  async getMe(userId) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      error.code = "USER_NOT_FOUND";
      throw error;
    }
    return toSafeUser(user);
  }

  async updateMe(userId, patch) {
    const allowed = {};
    if (typeof patch.name === "string") allowed.name = patch.name;
    if (typeof patch.bio === "string" || patch.bio === null) allowed.bio = patch.bio;

    const user = await User.findByIdAndUpdate(userId, allowed, { new: true, runValidators: true });
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      error.code = "USER_NOT_FOUND";
      throw error;
    }
    return toSafeUser(user);
  }

  async updateProfilePicture(userId, profilePicturePath) {
    const user = await User.findByIdAndUpdate(
      userId,
      { profilePicture: profilePicturePath },
      { new: true, runValidators: true }
    );
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      error.code = "USER_NOT_FOUND";
      throw error;
    }
    return toSafeUser(user);
  }

  async requestPasswordReset({ email }) {
    const user = await User.findOne({ email });
    // Keep response non-enumerative. If user does not exist, act successful.
    if (!user) {
      return { delivered: false, resetToken: null };
    }

    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + env.passwordResetTtlMs);

    await PasswordResetToken.create({
      userId: user._id,
      tokenHash,
      expiresAt,
    });

    return { delivered: true, resetToken: token, expiresAt };
  }

  async confirmPasswordReset({ token, newPassword }) {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const now = new Date();

    const reset = await PasswordResetToken.findOne({
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: now },
    });

    if (!reset) {
      const error = new Error("Invalid or expired reset token");
      error.statusCode = 400;
      error.code = "INVALID_RESET_TOKEN";
      throw error;
    }

    const passwordHash = await bcrypt.hash(newPassword, env.bcryptRounds);
    await User.findByIdAndUpdate(reset.userId, { passwordHash });
    reset.usedAt = new Date();
    await reset.save();

    return { success: true };
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, env.jwtSecret);
    } catch (_error) {
      const error = new Error("Invalid or expired token");
      error.statusCode = 401;
      error.code = "UNAUTHORIZED";
      throw error;
    }
  }
}

module.exports = new AuthService();

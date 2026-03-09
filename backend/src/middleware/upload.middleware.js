const fs = require("fs");
const path = require("path");
const multer = require("multer");
const env = require("../config/env");

const uploadDir = path.resolve(__dirname, "../../", env.uploadsDir, "profile-pictures");
fs.mkdirSync(uploadDir, { recursive: true });

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase() || ".jpg";
    const safeExt = [".jpg", ".jpeg", ".png", ".webp"].includes(ext) ? ext : ".jpg";
    cb(null, `${req.user.id}-${Date.now()}${safeExt}`);
  },
});

const fileFilter = (_req, file, cb) => {
  if (!allowedMimeTypes.has(file.mimetype)) {
    const error = new Error("Invalid file type. Allowed: jpeg, png, webp");
    error.statusCode = 400;
    error.code = "INVALID_UPLOAD_FILE_TYPE";
    return cb(error);
  }
  return cb(null, true);
};

const uploadProfilePicture = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.profilePictureMaxBytes,
  },
}).single("pfp");

module.exports = {
  uploadProfilePicture,
};

const express = require("express");
const {
  login,
  me,
  register,
  registerAlumni,
  requestPasswordResetOtp,
  resetPasswordWithOtp,
} = require("../controllers/authController");
const { protect } = require("../middlewares/auth");

const router = express.Router();

router.post("/register", register);
router.post("/register/alumni", registerAlumni);
router.post("/login", login);
router.post("/forgot-password/otp", requestPasswordResetOtp);
router.post("/reset-password/otp", resetPasswordWithOtp);
router.get("/me", protect, me);

module.exports = { authRoutes: router };

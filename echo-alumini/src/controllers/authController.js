const jwt = require("jsonwebtoken");
const { Op } = require("sequelize");
const { User, Otp } = require("../models");
const { sendOtpEmail } = require("../services/emailService");
const { createOtpHash, generateOtp, verifyOtp } = require("../utils/otp");

const signToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const register = async (req, res, next) => {
  try {
    const user = await User.create({
      ...req.body,
      role: req.body.role || "student",
      isVerified: false,
      verificationStatus: "pending",
    });
    const token = signToken(user.id, user.role);
    res.status(201).json({ token, user });
  } catch (error) {
    next(error);
  }
};

const registerAlumni = async (req, res, next) => {
  try {
    const { fullName, email, password, graduationYear, branch, company, jobTitle, bio } = req.body;
    if (!fullName || !email || !password || !graduationYear || !branch) {
      return res.status(400).json({
        message:
          "fullName, email, password, graduationYear and branch are required for alumni registration",
      });
    }

    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(409).json({ message: "Email already registered" });

    const user = await User.create({
      fullName,
      email,
      password,
      graduationYear,
      branch,
      company,
      jobTitle,
      bio,
      role: "alumni",
      isVerified: false,
      verificationStatus: "pending",
    });

    return res.status(201).json({
      message:
        "Alumni registration submitted successfully. Your account is pending admin verification.",
      user,
    });
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    if (user.role === "alumni" && user.verificationStatus !== "approved") {
      return res.status(403).json({
        message: "Your alumni account is pending verification by admin.",
      });
    }
    const token = signToken(user.id, user.role);
    return res.status(200).json({ token, user });
  } catch (error) {
    return next(error);
  }
};

const requestPasswordResetOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(200).json({
        message: "If this email is registered, an OTP has been sent.",
      });
    }

    const otp = generateOtp();
    const otpHash = await createOtpHash(otp);
    const expiryMinutes = Number(process.env.OTP_EXPIRY_MINUTES || 10);
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    await Otp.update(
      { isUsed: true },
      { where: { email, purpose: "reset_password", isUsed: false } }
    );

    await Otp.create({
      email,
      otpHash,
      purpose: "reset_password",
      expiresAt,
    });

    await sendOtpEmail({ to: email, otp, name: user.fullName });
    return res.status(200).json({
      message: "OTP sent to your email.",
    });
  } catch (error) {
    return next(error);
  }
};

const resetPasswordWithOtp = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res
        .status(400)
        .json({ message: "email, otp and newPassword are required" });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: "User not found" });

    const latestOtp = await Otp.findOne({
      where: {
        email,
        purpose: "reset_password",
        isUsed: false,
        expiresAt: { [Op.gt]: new Date() },
      },
      order: [["createdAt", "DESC"]],
    });

    if (!latestOtp) {
      return res.status(400).json({ message: "OTP expired or invalid" });
    }

    const isMatch = await verifyOtp(otp, latestOtp.otpHash);
    if (!isMatch) return res.status(400).json({ message: "Invalid OTP" });

    await user.update({ password: newPassword });
    await latestOtp.update({ isUsed: true });

    return res.status(200).json({ message: "Password reset successful." });
  } catch (error) {
    return next(error);
  }
};

const me = async (req, res) => {
  res.json({ user: req.user });
};

module.exports = {
  register,
  registerAlumni,
  login,
  me,
  requestPasswordResetOtp,
  resetPasswordWithOtp,
};

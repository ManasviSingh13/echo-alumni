const bcrypt = require("bcryptjs");

const generateOtp = () => `${Math.floor(100000 + Math.random() * 900000)}`;

const createOtpHash = (otp) => bcrypt.hash(otp, 10);

const verifyOtp = (otp, hash) => bcrypt.compare(otp, hash);

module.exports = { generateOtp, createOtpHash, verifyOtp };

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_APP_PASSWORD,
  },
});

const sendOtpEmail = async ({ to, otp, name }) => {
  if (!process.env.SMTP_EMAIL || !process.env.SMTP_APP_PASSWORD) {
    throw new Error("SMTP credentials are missing in environment variables");
  }

  await transporter.sendMail({
    from: `"Echo Alumni" <${process.env.SMTP_EMAIL}>`,
    to,
    subject: "Echo Alumni Password Reset OTP",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.5;">
        <h2>Password Reset Request</h2>
        <p>Hello ${name || "User"},</p>
        <p>Your OTP for resetting password is:</p>
        <h1 style="letter-spacing: 4px;">${otp}</h1>
        <p>This OTP expires in ${process.env.OTP_EXPIRY_MINUTES || 10} minutes.</p>
      </div>
    `,
  });
};

module.exports = { sendOtpEmail };

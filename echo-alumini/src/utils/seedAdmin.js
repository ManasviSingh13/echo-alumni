require("dotenv").config();
const { connectDB, sequelize } = require("../config/db");
const { User, syncDatabase } = require("../models");

const seed = async () => {
  await connectDB();
  await syncDatabase();

  const email = "admin@echoalumni.com";
  const exists = await User.findOne({ where: { email } });
  if (exists) {
    console.log("Admin already exists");
    await sequelize.close();
    return;
  }

  await User.create({
    fullName: "Echo Alumni Admin",
    email,
    password: "Admin@12345",
    role: "admin",
    isVerified: true,
    verificationStatus: "approved",
  });
  console.log("Admin seeded: admin@echoalumni.com / Admin@12345");
  await sequelize.close();
};

seed().catch(async (error) => {
  console.error(error.message);
  await sequelize.close();
  process.exit(1);
});

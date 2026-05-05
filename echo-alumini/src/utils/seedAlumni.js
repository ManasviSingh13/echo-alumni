require("dotenv").config();
const { connectDB, sequelize } = require("../config/db");
const { User, syncDatabase } = require("../models");

const alumniSeeds = [
  {
    fullName: "Aarav Sharma",
    email: "alumni.pending@echoalumni.local",
    password: "Alumni@12345",
    role: "alumni",
    graduationYear: 2022,
    branch: "CSE",
    company: "Contoso Labs",
    jobTitle: "Software Engineer",
    bio: "Pending verification alumni (for admin approval testing).",
    isVerified: false,
    verificationStatus: "pending",
  },
  {
    fullName: "Ishita Verma",
    email: "alumni.approved@echoalumni.local",
    password: "Alumni@12345",
    role: "alumni",
    graduationYear: 2021,
    branch: "IT",
    company: "Northwind",
    jobTitle: "Product Analyst",
    bio: "Approved alumni (can login immediately).",
    isVerified: true,
    verificationStatus: "approved",
  },
  {
    fullName: "Rohan Mehta",
    email: "alumni.approved2@echoalumni.local",
    password: "Alumni@12345",
    role: "alumni",
    graduationYear: 2020,
    branch: "ECE",
    company: "Fabrikam",
    jobTitle: "Hardware Engineer",
    bio: "Second approved alumni account.",
    isVerified: true,
    verificationStatus: "approved",
  },
];

const seed = async () => {
  await connectDB();
  await syncDatabase();

  for (const seedUser of alumniSeeds) {
    const existing = await User.findOne({ where: { email: seedUser.email } });
    if (existing) {
      await existing.update({
        fullName: seedUser.fullName,
        password: seedUser.password,
        role: seedUser.role,
        graduationYear: seedUser.graduationYear,
        branch: seedUser.branch,
        company: seedUser.company,
        jobTitle: seedUser.jobTitle,
        bio: seedUser.bio,
        isVerified: seedUser.isVerified,
        verificationStatus: seedUser.verificationStatus,
      });
      console.log(`Updated alumni: ${seedUser.email}`);
    } else {
      await User.create(seedUser);
      console.log(`Created alumni: ${seedUser.email}`);
    }
  }

  console.log("\nSeeded alumni accounts:");
  for (const u of alumniSeeds) {
    console.log(`- ${u.email} / ${u.password} (${u.verificationStatus})`);
  }

  await sequelize.close();
};

seed().catch(async (error) => {
  console.error(error.message);
  await sequelize.close();
  process.exit(1);
});

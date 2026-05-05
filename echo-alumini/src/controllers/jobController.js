const { Job, User } = require("../models");

const createJob = async (req, res, next) => {
  try {
    const job = await Job.create({
      ...req.body,
      postedById: req.user.id,
    });
    res.status(201).json({ job });
  } catch (error) {
    next(error);
  }
};

const listJobs = async (_req, res, next) => {
  try {
    const jobs = await Job.findAll({
      include: [{ model: User, as: "postedBy", attributes: ["id", "fullName", "email"] }],
      order: [["createdAt", "DESC"]],
    });
    res.json({ jobs });
  } catch (error) {
    next(error);
  }
};

module.exports = { createJob, listJobs };

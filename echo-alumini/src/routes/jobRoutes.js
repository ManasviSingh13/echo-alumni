const express = require("express");
const { createJob, listJobs } = require("../controllers/jobController");
const { authorize, protect } = require("../middlewares/auth");

const router = express.Router();

router.get("/", listJobs);
router.post("/", protect, authorize("admin", "alumni"), createJob);

module.exports = { jobRoutes: router };

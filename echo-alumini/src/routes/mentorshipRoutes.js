const express = require("express");
const {
  listMyMentorships,
  requestMentorship,
} = require("../controllers/mentorshipController");
const { authorize, protect } = require("../middlewares/auth");

const router = express.Router();

router.use(protect);
router.get("/my-requests", listMyMentorships);
router.post("/request", authorize("student"), requestMentorship);

module.exports = { mentorshipRoutes: router };

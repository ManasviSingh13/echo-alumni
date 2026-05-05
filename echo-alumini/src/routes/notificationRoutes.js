const express = require("express");
const {
  markRead,
  myNotifications,
} = require("../controllers/notificationController");
const { protect } = require("../middlewares/auth");

const router = express.Router();

router.use(protect);
router.get("/me", myNotifications);
router.patch("/:id/read", markRead);

module.exports = { notificationRoutes: router };

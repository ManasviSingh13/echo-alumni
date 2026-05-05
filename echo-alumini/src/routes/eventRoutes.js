const express = require("express");
const { createEvent, listEvents } = require("../controllers/eventController");
const { authorize, protect } = require("../middlewares/auth");
const { upload } = require("../services/uploadService");

const router = express.Router();

router.get("/", listEvents);
router.post(
  "/",
  protect,
  authorize("admin", "alumni"),
  upload.single("image"),
  createEvent
);

module.exports = { eventRoutes: router };

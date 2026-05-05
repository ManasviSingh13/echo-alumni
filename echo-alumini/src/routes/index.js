const express = require("express");
const { authRoutes } = require("./authRoutes");
const { userRoutes } = require("./userRoutes");
const { eventRoutes } = require("./eventRoutes");
const { mentorshipRoutes } = require("./mentorshipRoutes");
const { jobRoutes } = require("./jobRoutes");
const { notificationRoutes } = require("./notificationRoutes");
const { adminRoutes } = require("./adminRoutes");

const apiRouter = express.Router();

apiRouter.use("/auth", authRoutes);
apiRouter.use("/users", userRoutes);
apiRouter.use("/events", eventRoutes);
apiRouter.use("/mentorship", mentorshipRoutes);
apiRouter.use("/jobs", jobRoutes);
apiRouter.use("/notifications", notificationRoutes);
apiRouter.use("/admin", adminRoutes);

module.exports = { apiRouter };

const express = require("express");
const { listPendingAlumni, verifyUser } = require("../controllers/adminController");
const { authorize, protect } = require("../middlewares/auth");

const router = express.Router();

router.use(protect, authorize("admin"));
router.get("/users/pending-alumni", listPendingAlumni);
router.patch("/users/:id/verify", verifyUser);

module.exports = { adminRoutes: router };

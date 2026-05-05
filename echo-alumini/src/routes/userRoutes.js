const express = require("express");
const { listUsers, updateProfile } = require("../controllers/userController");
const { protect } = require("../middlewares/auth");

const router = express.Router();

router.use(protect);
router.get("/", listUsers);
router.patch("/me", updateProfile);

module.exports = { userRoutes: router };

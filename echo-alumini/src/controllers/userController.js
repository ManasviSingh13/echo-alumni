const { Op } = require("sequelize");
const { User } = require("../models");

const listUsers = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === "admin";

    const where = isAdmin
      ? { role: { [Op.in]: ["student", "alumni"] } }
      : { role: "alumni", verificationStatus: "approved" };

    const users = await User.findAll({
      where,
      attributes: { exclude: ["password"] },
      order: [["fullName", "ASC"]],
    });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    delete updates.password;
    await req.user.update(updates);
    res.json({ user: req.user });
  } catch (error) {
    next(error);
  }
};

module.exports = { listUsers, updateProfile };

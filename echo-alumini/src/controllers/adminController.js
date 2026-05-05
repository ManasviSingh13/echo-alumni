const { User } = require("../models");

const verifyUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    await user.update({ isVerified: true, verificationStatus: "approved" });
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

const listPendingAlumni = async (_req, res, next) => {
  try {
    const users = await User.findAll({
      where: {
        role: "alumni",
        verificationStatus: "pending",
      },
      attributes: { exclude: ["password"] },
      order: [["createdAt", "DESC"]],
    });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

module.exports = { verifyUser, listPendingAlumni };

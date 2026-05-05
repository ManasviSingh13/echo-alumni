const { Notification } = require("../models");

const myNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.findAll({
      where: { userId: req.user.id },
      order: [["createdAt", "DESC"]],
    });
    res.json({ notifications });
  } catch (error) {
    next(error);
  }
};

const markRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }
    await notification.update({ read: true });
    return res.json({ notification });
  } catch (error) {
    return next(error);
  }
};

module.exports = { myNotifications, markRead };

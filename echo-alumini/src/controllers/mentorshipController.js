const { Mentorship, User } = require("../models");

const requestMentorship = async (req, res, next) => {
  try {
    const mentorship = await Mentorship.create({
      mentorId: req.body.mentorId,
      menteeId: req.user.id,
      message: req.body.message,
    });
    res.status(201).json({ mentorship });
  } catch (error) {
    next(error);
  }
};

const listMyMentorships = async (req, res, next) => {
  try {
    const mentorships = await Mentorship.findAll({
      where: { menteeId: req.user.id },
      include: [{ model: User, as: "mentor", attributes: ["id", "fullName", "email"] }],
      order: [["createdAt", "DESC"]],
    });
    res.json({ mentorships });
  } catch (error) {
    next(error);
  }
};

module.exports = { requestMentorship, listMyMentorships };

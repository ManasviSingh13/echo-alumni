const { Event, User } = require("../models");

const createEvent = async (req, res, next) => {
  try {
    const imageUrl = req.file?.location || null;
    const event = await Event.create({
      ...req.body,
      imageUrl,
      createdById: req.user.id,
    });
    res.status(201).json({ event });
  } catch (error) {
    next(error);
  }
};

const listEvents = async (_req, res, next) => {
  try {
    const events = await Event.findAll({
      include: [{ model: User, as: "createdBy", attributes: ["id", "fullName", "email"] }],
      order: [["date", "ASC"]],
    });
    res.json({ events });
  } catch (error) {
    next(error);
  }
};

module.exports = { createEvent, listEvents };

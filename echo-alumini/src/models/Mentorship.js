module.exports = (sequelize, DataTypes) =>
  sequelize.define("Mentorship", {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    mentorId: { type: DataTypes.UUID, allowNull: false },
    menteeId: { type: DataTypes.UUID, allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    status: {
      type: DataTypes.ENUM("pending", "accepted", "rejected", "completed"),
      defaultValue: "pending",
    },
  });

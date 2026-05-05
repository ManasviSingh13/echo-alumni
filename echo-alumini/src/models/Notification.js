module.exports = (sequelize, DataTypes) =>
  sequelize.define("Notification", {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false },
    title: { type: DataTypes.STRING, allowNull: false },
    body: { type: DataTypes.TEXT, allowNull: false },
    read: { type: DataTypes.BOOLEAN, defaultValue: false },
    type: {
      type: DataTypes.ENUM("general", "event", "mentorship", "job", "admin"),
      defaultValue: "general",
    },
  });

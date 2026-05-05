module.exports = (sequelize, DataTypes) =>
  sequelize.define("Job", {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false },
    company: { type: DataTypes.STRING, allowNull: false },
    location: { type: DataTypes.STRING, allowNull: false },
    type: {
      type: DataTypes.ENUM("full-time", "part-time", "internship"),
      allowNull: false,
    },
    description: { type: DataTypes.TEXT, allowNull: false },
    applyUrl: { type: DataTypes.STRING, allowNull: false },
    postedById: { type: DataTypes.UUID, allowNull: false },
  });

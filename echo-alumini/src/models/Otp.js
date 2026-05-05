module.exports = (sequelize, DataTypes) =>
  sequelize.define("Otp", {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    email: { type: DataTypes.STRING, allowNull: false },
    otpHash: { type: DataTypes.STRING, allowNull: false },
    purpose: {
      type: DataTypes.ENUM("reset_password"),
      defaultValue: "reset_password",
    },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
    isUsed: { type: DataTypes.BOOLEAN, defaultValue: false },
  });

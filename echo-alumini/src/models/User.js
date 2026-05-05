const bcrypt = require("bcryptjs");

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      fullName: { type: DataTypes.STRING, allowNull: false },
      email: { type: DataTypes.STRING, allowNull: false, unique: true },
      password: { type: DataTypes.STRING, allowNull: false },
      role: {
        type: DataTypes.ENUM("student", "alumni", "admin"),
        defaultValue: "student",
      },
      graduationYear: { type: DataTypes.INTEGER },
      branch: { type: DataTypes.STRING },
      company: { type: DataTypes.STRING },
      jobTitle: { type: DataTypes.STRING },
      bio: { type: DataTypes.TEXT },
      avatarUrl: { type: DataTypes.STRING },
      linkedinUrl: { type: DataTypes.STRING },
      twitterUrl: { type: DataTypes.STRING },
      githubUrl: { type: DataTypes.STRING },
      isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
      verificationStatus: {
        type: DataTypes.ENUM("pending", "approved", "rejected"),
        defaultValue: "pending",
      },
    },
    {
      hooks: {
        beforeCreate: async (user) => {
          user.password = await bcrypt.hash(user.password, 10);
        },
        beforeUpdate: async (user) => {
          if (user.changed("password")) {
            user.password = await bcrypt.hash(user.password, 10);
          }
        },
      },
    }
  );

  User.prototype.comparePassword = function comparePassword(password) {
    return bcrypt.compare(password, this.password);
  };

  return User;
};

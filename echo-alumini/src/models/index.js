const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const User = require("./User")(sequelize, DataTypes);
const Event = require("./Event")(sequelize, DataTypes);
const Job = require("./Job")(sequelize, DataTypes);
const Mentorship = require("./Mentorship")(sequelize, DataTypes);
const Notification = require("./Notification")(sequelize, DataTypes);
const Otp = require("./Otp")(sequelize, DataTypes);

User.hasMany(Event, { foreignKey: "createdById", as: "events" });
Event.belongsTo(User, { foreignKey: "createdById", as: "createdBy" });

User.hasMany(Job, { foreignKey: "postedById", as: "jobs" });
Job.belongsTo(User, { foreignKey: "postedById", as: "postedBy" });

User.hasMany(Mentorship, { foreignKey: "mentorId", as: "mentorRequests" });
User.hasMany(Mentorship, { foreignKey: "menteeId", as: "menteeRequests" });
Mentorship.belongsTo(User, { foreignKey: "mentorId", as: "mentor" });
Mentorship.belongsTo(User, { foreignKey: "menteeId", as: "mentee" });

User.hasMany(Notification, { foreignKey: "userId", as: "notifications" });
Notification.belongsTo(User, { foreignKey: "userId", as: "user" });

const syncDatabase = async () => {
  // Only sync in development, and use basic sync for faster startup
  if (process.env.NODE_ENV === 'development') {
    console.log('Syncing database...');
    await sequelize.sync(); // Creates tables if they don't exist, much faster than alter: true
    console.log('Database synced successfully');
  }
};

module.exports = {
  sequelize,
  User,
  Event,
  Job,
  Mentorship,
  Notification,
  Otp,
  syncDatabase,
};

const { app } = require("./app");
const { connectDB } = require("./config/db");
const { syncDatabase } = require("./models");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await syncDatabase();
  app.listen(PORT, () => {
    console.log(`Echo Alumni backend running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});

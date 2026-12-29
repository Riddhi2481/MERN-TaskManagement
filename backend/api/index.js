
const connectDB = require("../src/config/db");
const app = require("../src/app");

module.exports = async (req, res) => {
  if (req.method === "OPTIONS") {
    return app(req, res);
  }

  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error("Database connection failed:", error);
    return res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
};

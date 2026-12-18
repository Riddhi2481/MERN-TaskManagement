const dotenv = require("dotenv");
dotenv.config();

const connectDB = require("../src/config/db");
const app = require("../src/app");

let dbConnectionPromise;

module.exports = async (req, res) => {
  try {
    if (!dbConnectionPromise) {
      dbConnectionPromise = connectDB().catch((error) => {
        dbConnectionPromise = null;
        throw error;
      });
    }

    await dbConnectionPromise;

    return app(req, res);
  } catch (error) {
    console.error("Database connection failed:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
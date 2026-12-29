
// Load environment variables FIRST
require("dotenv").config();

const connectDB = require("./config/db");
const app = require("./app");

// Local development server
if (process.env.VERCEL !== "1") {
  const PORT = process.env.PORT || 5000;

  const startServer = async () => {
    try {
      await connectDB();

      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    } catch (error) {
      console.error("Failed to start server:", error.message);
      process.exit(1);
    }
  };

  startServer();
}

// Vercel serverless handler
const handler = async (req, res) => {
  if (req.method === "OPTIONS") {
    return app(req, res);
  }

  try {
    // Ensure MongoDB is connected before handling requests
    await connectDB();

    return app(req, res);
  } catch (error) {
    console.error("Database connection error:", error);

    return res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
};

module.exports = handler;

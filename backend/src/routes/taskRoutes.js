const express = require("express");

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
} = require("../controllers/taskController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Create task
router.post("/", protect, authorizeRoles("admin", "member"), createTask);

// Get all tasks
router.get("/", protect, authorizeRoles("admin", "member"), getTasks);

// Get task by ID
router.get("/:id", protect, authorizeRoles("admin", "member"), getTaskById);

// Update task
router.put("/:id", protect, authorizeRoles("admin", "member"), updateTask);

// Delete task
router.delete("/:id", protect, authorizeRoles("admin", "member"), deleteTask);

// Update task status
router.patch("/:id/status", protect, authorizeRoles("admin", "member"), updateTaskStatus);

module.exports = router;
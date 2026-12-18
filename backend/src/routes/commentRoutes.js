
const express = require("express");
const router = express.Router();

const {
  createComment,
  getTaskComments,
  deleteComment,
} = require("../controllers/commentController");

const protect = require("../middleware/authMiddleware");

router.post("/tasks/:id/comments", protect, createComment);

router.get("/tasks/:id/comments", protect, getTaskComments);

router.delete("/comments/:id", protect, deleteComment);

module.exports = router;

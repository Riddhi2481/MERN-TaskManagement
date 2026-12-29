
const Comment = require("../models/Comment");
const Task = require("../models/Task");

const isAdmin = (req) => req.user.role === "admin";

const canAccessTask = (task, req) =>
  isAdmin(req) ||
  task.createdBy.toString() === req.user.id ||
  task.assignedTo?.toString() === req.user.id ||
  task.project?.createdBy?.toString() === req.user.id;

// CREATE COMMENT
const createComment = async (req, res, next) => {
  try {
    const { content } = req.body;
    const { id } = req.params;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment content is required",
      });
    }

    const task = await Task.findById(id)
      .populate("project", "createdBy");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (!canAccessTask(task, req)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to comment on this task",
      });
    }

    const comment = await Comment.create({
      task: id,
      user: req.user.id,
      content: content.trim(),
    });

    await comment.populate("user", "name email");

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment,
    });
  } catch (error) {
    next(error);
  }
};

// GET COMMENTS
const getTaskComments = async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await Task.findById(id)
      .populate("project", "createdBy");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (!canAccessTask(task, req)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view comments for this task",
      });
    }

    const comments = await Comment.find({ task: id })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: comments.length,
      comments,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE COMMENT
const updateComment = async (req, res, next) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment content is required",
      });
    }

    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    const isOwner = comment.user.toString() === req.user.id;

    if (!isOwner && !isAdmin(req)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to edit this comment",
      });
    }

    comment.content = content.trim();
    await comment.save();
    await comment.populate("user", "name email");

    res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      comment,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE COMMENT
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    const isOwner = comment.user.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this comment",
      });
    }

    await comment.deleteOne();

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComment,
  getTaskComments,
  updateComment,
  deleteComment,
};

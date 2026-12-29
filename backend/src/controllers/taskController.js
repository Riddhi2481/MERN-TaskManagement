const Task = require("../models/Task");
const Project = require("../models/Project");
const Notification = require("../models/Notification");

const isAdmin = (req) => req.user.role === "admin";

const getId = (value) => value?._id?.toString() || value?.toString();

const hasTaskAccess = (task, req) =>
  isAdmin(req) ||
  getId(task.createdBy) === req.user.id ||
  getId(task.assignedTo) === req.user.id ||
  getId(task.project?.createdBy) === req.user.id;

const canManageTask = (task, req) =>
  isAdmin(req) ||
  getId(task.createdBy) === req.user.id ||
  getId(task.assignedTo) === req.user.id ||
  getId(task.project?.createdBy) === req.user.id;

const canDeleteTask = (task, req) =>
  isAdmin(req) ||
  getId(task.createdBy) === req.user.id ||
  getId(task.project?.createdBy) === req.user.id;

const canAccessProject = (project, req) =>
  isAdmin(req) ||
  project.createdBy.toString() === req.user.id;

const normalizeStatus = (status) =>
  status === "completed" ? "done" : status;

const normalizePriority = (priority) =>
  priority || "medium";

const normalizeTaskStatus = (task) => {
  if (!task) return task;

  const normalizedTask = task.toObject
    ? task.toObject()
    : { ...task };

  normalizedTask.status = normalizeStatus(normalizedTask.status);
  normalizedTask.priority = normalizePriority(normalizedTask.priority);
  return normalizedTask;
};

const createNotification = async ({
  recipient,
  sender,
  task,
  type,
  message,
}) => {
  try {
    if (!recipient || recipient.toString() === sender?.toString()) {
      return;
    }

    const existingNotification = await Notification.findOne({
      recipient,
      sender,
      task,
      type,
      message,
    });

    if (existingNotification) {
      return;
    }

    await Notification.create({
      recipient,
      sender,
      task,
      type,
      message,
    });
  } catch (error) {
    console.error("Failed to create notification:", error.message);
  }
};

// CREATE TASK
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      project,
      assignedTo,
      status,
      priority,
    } = req.body;

    if (!title || !project) {
      return res.status(400).json({
        success: false,
        message: "Title and project are required",
      });
    }

    const allowedPriorities = ["low", "medium", "high"];
    const taskPriority = normalizePriority(priority);

    if (!allowedPriorities.includes(taskPriority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task priority",
      });
    }

    const taskProject = await Project.findById(project);

    if (!taskProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (!canAccessProject(taskProject, req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignedTo,
      status: normalizeStatus(status),
      priority: taskPriority,
      createdBy: req.user.id,
    });

    if (assignedTo) {
      await createNotification({
        recipient: assignedTo,
        sender: req.user.id,
        task: task._id,
        type: "assignment",
        message: `You were assigned to task "${task.title}"`,
      });
    }

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task: normalizeTaskStatus(task),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL TASKS
const getTasks = async (req, res) => {
  try {
    const { project } = req.query;

    if (project) {
      const taskProject = await Project.findById(project);

      if (!taskProject) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      if (!canAccessProject(taskProject, req)) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }
    }

    let filter = project ? { project } : {};

    if (!isAdmin(req)) {
      const projects = await Project.find({
        createdBy: req.user.id,
      }).select("_id");

      const projectIds = projects.map((item) => item._id);

      filter = {
        ...filter,
        $or: [
          { createdBy: req.user.id },
          { assignedTo: req.user.id },
          { project: { $in: projectIds } },
        ],
      };
    }

    const tasks = await Task.find(filter)
      .populate("project", "name createdBy")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks: tasks.map(normalizeTaskStatus),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET TASK BY ID
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("project", "name createdBy")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (!hasTaskAccess(task, req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    res.status(200).json({
      success: true,
      task: normalizeTaskStatus(task),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE TASK
const updateTask = async (req, res) => {
  try {
    const {
      title,
      description,
      status,
      priority,
      project,
      assignedTo,
    } = req.body;

    const allowedPriorities = ["low", "medium", "high"];

    if (
      priority !== undefined &&
      !allowedPriorities.includes(priority)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid task priority",
      });
    }

    const task = await Task.findById(req.params.id)
      .populate("project", "createdBy");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (!canDeleteTask(task, req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const previousAssignee = task.assignedTo?.toString();
    const previousStatus = task.status;

    if (project) {
      const taskProject = await Project.findById(project);

      if (!taskProject) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      if (!canAccessProject(taskProject, req)) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }
    }

    const taskUpdate = {
      title,
      description,
      status: normalizeStatus(status),
      project,
      assignedTo: assignedTo || null,
    };

    if (priority !== undefined) {
      taskUpdate.priority = priority;
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      taskUpdate,
      {
        new: true,
        runValidators: true,
      }
    );

    const nextAssignee = updatedTask.assignedTo?.toString();
    const nextStatus = normalizeStatus(updatedTask.status);

    if (assignedTo && nextAssignee !== previousAssignee) {
      await createNotification({
        recipient: nextAssignee,
        sender: req.user.id,
        task: updatedTask._id,
        type: "assignment",
        message: `You were assigned to task "${updatedTask.title}"`,
      });
    }

    if (
      nextAssignee &&
      previousStatus !== nextStatus
    ) {
      await createNotification({
        recipient: nextAssignee,
        sender: req.user.id,
        task: updatedTask._id,
        type: "status-change",
        message: `Task "${updatedTask.title}" status changed to ${nextStatus}`,
      });
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task: normalizeTaskStatus(updatedTask),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE TASK
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("project", "createdBy");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (!canManageTask(task, req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE TASK STATUS
const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const normalizedStatus = normalizeStatus(status);

    const allowedStatuses = [
      "todo",
      "in-progress",
      "review",
      "done",
    ];

    if (!allowedStatuses.includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status",
      });
    }

    const task = await Task.findById(req.params.id)
      .populate("project", "createdBy");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (!canManageTask(task, req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const previousStatus = task.status;

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { status: normalizedStatus },
      {
        new: true,
        runValidators: true,
      }
    );

    if (
      updatedTask.assignedTo &&
      previousStatus !== normalizedStatus
    ) {
      await createNotification({
        recipient: updatedTask.assignedTo,
        sender: req.user.id,
        task: updatedTask._id,
        type: "status-change",
        message: `Task "${updatedTask.title}" status changed to ${normalizedStatus}`,
      });
    }

    res.status(200).json({
      success: true,
      message: "Task status updated successfully",
      task: normalizeTaskStatus(updatedTask),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
};
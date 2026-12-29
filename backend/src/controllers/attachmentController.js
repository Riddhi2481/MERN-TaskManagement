
const Task = require("../models/Task");
const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

const isAdmin = (req) => req.user.role === "admin";

const getId = (value) => value?._id?.toString() || value?.toString();

const canManageTask = (task, req) =>
  isAdmin(req) ||
  getId(task.createdBy) === req.user.id ||
  getId(task.assignedTo) === req.user.id ||
  getId(task.project?.createdBy) === req.user.id;

// UPLOAD ATTACHMENT
const uploadAttachment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a file",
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

    if (!canManageTask(task, req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "task-management/attachments",
          resource_type: "auto",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      Readable.from(req.file.buffer).pipe(stream);
    });

    task.attachments.push({
      fileName: req.file.originalname,
      fileUrl: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      resourceType: uploadResult.resource_type,
      project: task.project._id,
      uploadedBy: req.user.id,
    });

    await task.save();

    const attachment = task.attachments[
      task.attachments.length - 1
    ];

    res.status(201).json({
      success: true,
      message: "Attachment uploaded successfully",
      attachment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// REMOVE ATTACHMENT
const removeAttachment = async (req, res) => {
  try {
    const { id, attachmentId } = req.params;

    const task = await Task.findById(id)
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

    const attachment = task.attachments.id(attachmentId);

    if (!attachment) {
      return res.status(404).json({
        success: false,
        message: "Attachment not found",
      });
    }

    await cloudinary.uploader.destroy(
      attachment.publicId,
      {
        resource_type: attachment.resourceType || "image",
      }
    );

    task.attachments.pull(attachmentId);
    await task.save();

    res.status(200).json({
      success: true,
      message: "Attachment removed successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  uploadAttachment,
  removeAttachment,
};

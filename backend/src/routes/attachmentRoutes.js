
const express = require("express");
const router = express.Router();

const {
  uploadAttachment,
  removeAttachment,
} = require("../controllers/attachmentController");

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.post(
  "/tasks/:id/attachments",
  protect,
  upload.single("file"),
  uploadAttachment
);

router.delete(
  "/tasks/:id/attachments/:attachmentId",
  protect,
  removeAttachment
);

module.exports = router;

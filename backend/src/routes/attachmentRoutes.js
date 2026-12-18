
const express = require("express");
const router = express.Router();

const {
  uploadAttachment,
} = require("../controllers/attachmentController");

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.post(
  "/tasks/:id/attachments",
  protect,
  upload.single("file"),
  uploadAttachment
);

module.exports = router;

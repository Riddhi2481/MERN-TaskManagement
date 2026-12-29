
const express = require("express");
const router = express.Router();

const {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

router.post("/", protect, authorizeRoles("admin", "member"), createProject);
router.get("/", protect, authorizeRoles("admin", "member"), getAllProjects);
router.get("/:id", protect, authorizeRoles("admin", "member"), getProjectById);
router.put("/:id", protect, authorizeRoles("admin", "member"), updateProject);
router.delete("/:id", protect, authorizeRoles("admin", "member"), deleteProject);

module.exports = router;

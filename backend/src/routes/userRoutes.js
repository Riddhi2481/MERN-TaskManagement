const express = require("express");

const {
  getProfile,
  updateProfile,
  getUsers,
  updateUserRole,
} = require("../controllers/userController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/profile", protect, getProfile);

router.put("/profile", protect, updateProfile);

router.get("/", protect, getUsers);

router.patch(
  "/:id/role",
  protect,
  authorizeRoles("admin"),
  updateUserRole
);

module.exports = router;
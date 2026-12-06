const express = require("express");
const router = express.Router();
const c = require("../controllers/providerController");
const authMiddleware = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const { upload } = require("../utils/upload");

router.use(authMiddleware);

// Provider
router.post("/apply", authorize("provider"), upload.array("documents", 5), c.apply);
router.get("/me", authorize("provider"), c.getMyProfile);

// Customer (and admin) browse verified providers
router.get("/", authorize("customer", "admin"), c.listVerified);

// Admin review
router.get("/admin/all", authorize("admin"), c.adminList);
router.patch("/:id/verify", authorize("admin"), c.verify);
router.patch("/:id/reject", authorize("admin"), c.reject);

module.exports = router;

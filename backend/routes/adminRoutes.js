const express = require("express");
const router = express.Router();
const c = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.use(authMiddleware, authorize("admin"));

router.get("/stats", c.stats);
router.get("/bookings", c.searchBookings);

module.exports = router;

const express = require("express");
const router = express.Router();
const c = require("../controllers/bookingController");
const authMiddleware = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.use(authMiddleware);

router.post("/", authorize("customer"), c.createBooking);
router.get("/", c.listBookings);
router.get("/:id", c.getBooking);
router.get("/:id/history", c.getHistory);
router.patch("/:id/status", c.updateStatus); // role + ownership checked inside

module.exports = router;

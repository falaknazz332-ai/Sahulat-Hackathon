const express = require("express");
const router = express.Router();
const c = require("../controllers/paymentController");
const authMiddleware = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.use(authMiddleware);

router.get("/wallet", authorize("customer"), c.getWallet);
router.post("/wallet/topup", authorize("customer"), c.topUp);
router.post("/bookings/:id/pay", authorize("customer"), c.payBooking);
router.get("/bookings/:id/receipt", c.getReceipt); // ownership checked inside

module.exports = router;

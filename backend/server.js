const dotenv = require("dotenv");
dotenv.config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");
const { initSocket } = require("./socket");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();
app.set("trust proxy", 1);// Middleware
app.use(helmet());
app.use(cors({ origin: (process.env.CLIENT_URL || "*").split(",") }));
app.use(express.json());

// Database Connection
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ message: "Database connection failed" });
  }
});

// Limit login/signup brute force
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, max: 50 }));

// Routes
app.use("/api/auth", require("./routes/authRoute"));
app.use("/api/providers", require("./routes/providerRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/payments", require("./routes/paymentRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

// Home Route
app.get("/", (req, res) => {
  res.send("Sahulat API is Running");
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;

// Start Server (HTTP + Socket.IO)
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  const server = http.createServer(app);
  initSocket(server);
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

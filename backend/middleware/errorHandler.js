const notFound = (req, res) => res.status(404).json({ message: "Route not found" });

const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || "Server error";

  if (err.code === 11000) { status = 409; message = "Duplicate value"; }
  if (err.name === "CastError") { status = 400; message = "Invalid id"; }
  if (err.name === "ValidationError") { status = 400; }
  if (err.name === "MulterError") { status = 400; }
  if (status === 500 && process.env.NODE_ENV === "production") message = "Server error";

  if (status === 500) console.error(err);
  res.status(status).json({ message });
};

module.exports = { notFound, errorHandler };

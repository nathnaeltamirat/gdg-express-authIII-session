export const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({ message: "Invalid token" });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({ message: "Token expired" });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: "Email already in use" });
  }

  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
};

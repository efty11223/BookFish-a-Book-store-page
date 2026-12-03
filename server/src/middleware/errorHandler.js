export function notFound(req, res) {
  res
    .status(404)
    .json({ message: `Route not found: ${req.method} ${req.path}` });
}

export function errorHandler(error, _req, res, _next) {
  console.error(error);
  if (error.code === 11000)
    return res
      .status(409)
      .json({ message: "That email or ISBN is already in use." });
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  res
    .status(error.status || 500)
    .json({ message: error.message || "An unexpected server error occurred." });
}

/**
 * Handle requests to undefined routes with a 404 JSON response.
 */
function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

/**
 * Centralized error-handling middleware.
 * Normalizes Mongoose validation/cast errors and malformed JSON errors,
 * and avoids leaking internal error details or stack traces in production.
 */
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const isProduction = process.env.NODE_ENV === "production";

  if (!isProduction) {
    console.error("API Error:", err.message);
  }

  if (err.type === "entity.parse.failed" || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload"
    });
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: messages[0] || "Validation error"
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource identifier"
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500 && isProduction
      ? "Internal server error"
      : statusCode >= 500
        ? "An unexpected server error occurred"
        : err.message || "Request failed";

  res.status(statusCode).json({
    success: false,
    message
  });
}

module.exports = {
  notFound,
  errorHandler
};

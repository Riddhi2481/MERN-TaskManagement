const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal Server Error";

  if (err.name === "MulterError") {
    statusCode = 400;
  }

  if (err instanceof SyntaxError && err.status === 400) {
    statusCode = 400;
    message = "Invalid JSON payload";
  }

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((validationError) => validationError.message)
      .join(", ");
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID";
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = "Duplicate record";
  }

  if (process.env.NODE_ENV !== "production") {
    console.error(err);
  }

  if (statusCode >= 500) {
    message =
      process.env.NODE_ENV === "production"
        ? "Internal Server Error"
        : message;
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorMiddleware;
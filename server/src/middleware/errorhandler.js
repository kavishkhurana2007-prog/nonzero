const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.code === 11000) {
    return res.status(409).json({
      message: "A record with this email or phone already exists",
    });
  }

  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({
      message: "Invalid data provided",
    });
  }

  console.error(err);

  return res.status(500).json({
    message: "Internal server error",
  });
};

export default errorHandler;
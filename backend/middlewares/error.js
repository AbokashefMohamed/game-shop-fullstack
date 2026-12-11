// Middleware for 404
const notFound = (req, res, next) => {
  // Make a new Error that says which url was not found
  const error = new Error(`Not Found - ${req.originalUrl}`);

  // Set the HTTP status to 404
  res.status(404);

  // Send the error to the next error handler
  next(error);
};

// General error handler
const errorHandler = (err, req, res, next) => {
  // Use the existing status code, or 500 if it is 200
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);

  // Send back a json response with the error message
  res.json({
      message: err.message,

      // Do not show in production
      stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
};

module.exports = { notFound, errorHandler };

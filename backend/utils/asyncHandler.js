// Wraps an async express route handler and forwards errors to next()
// so we avoid try/catch boilerplate in every controller.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;

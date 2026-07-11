// Express 4 doesn't catch rejected promises from async handlers, so wrap them:
// any thrown/rejected error is forwarded to the central error handler via next().
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

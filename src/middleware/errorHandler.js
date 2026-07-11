// Unknown route -> 404 in the same JSON shape as every other error.
function notFound(req, res) {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Central error handler. Every error ends up here (via next(err)).
// Operational errors carry a `.status` and a safe message we can show the client
// (e.g. the 502/503 from the news service). Anything without a status is treated
// as an unexpected 500 — we log it server-side but never leak the message/stack.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    if (!err.status) {
        console.error('Unexpected error:', err);
    }
    const status = err.status || 500;
    const message = err.status ? err.message : 'Internal server error';
    res.status(status).json({ error: message });
}

module.exports = { notFound, errorHandler };

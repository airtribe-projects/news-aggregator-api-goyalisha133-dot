const jwt = require('jsonwebtoken');
const config = require('../config');
const userStore = require('../services/userStore');

// Reads "Authorization: Bearer <token>", verifies it, and attaches the user to
// req.user. Any missing/invalid/expired token => 401.
function auth(req, res, next) {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Missing or malformed token' });
    }

    try {
        const payload = jwt.verify(token, config.jwtSecret);
        const user = userStore.findByEmail(payload.email);
        if (!user) {
            return res.status(401).json({ error: 'User no longer exists' });
        }
        req.user = user;
        next();
    } catch (err) {
        // covers invalid signature and expired tokens
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
}

module.exports = auth;

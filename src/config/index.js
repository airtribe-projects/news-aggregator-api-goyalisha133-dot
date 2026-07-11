require('dotenv').config();

// One place to read env vars, with defaults so the app runs even without a .env
// (the tests run with no .env at all).
module.exports = {
    port: process.env.PORT || 3000,
    jwtSecret: process.env.JWT_SECRET || 'my-secret-key',
    jwtExpiresIn: '1h',
    newsApiKey: process.env.NEWS_API_KEY,
    cacheTtlSeconds: Number(process.env.CACHE_TTL_SECONDS) || 300,
};

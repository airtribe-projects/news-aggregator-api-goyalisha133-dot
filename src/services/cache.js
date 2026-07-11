// Tiny in-memory cache: key -> { data, expiresAt }. Good enough to avoid
// hammering NewsAPI (free tier = 100 requests/day).
const store = new Map();

function get(key) {
    const entry = store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
        store.delete(key); // expired
        return null;
    }
    return entry.data;
}

function set(key, data, ttlSeconds) {
    store.set(key, { data, expiresAt: Date.now() + ttlSeconds * 1000 });
}

module.exports = { get, set };

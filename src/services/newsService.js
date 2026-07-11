const config = require('../config');
const cache = require('./cache');

const NEWS_API_URL = 'https://newsapi.org/v2/everything';
const REQUEST_TIMEOUT_MS = 5000;

// Fetch articles from NewsAPI for the given preferences (keyword search).
// Returns an array of articles. Throws an error with a `.status` (502/503) when
// the upstream call fails, so the controller can translate it for the client.
async function fetchNews(preferences) {
    // No key configured (e.g. the test env) or no preferences -> nothing to fetch.
    // We return an empty list instead of erroring so /news still responds 200.
    if (!config.newsApiKey) {
        console.warn('[news] NEWS_API_KEY not set — returning empty news list');
        return [];
    }
    if (!preferences || preferences.length === 0) {
        return [];
    }

    // Cache key is the preferences, sorted so ['a','b'] and ['b','a'] share it.
    const cacheKey = [...preferences].sort().join(',');
    const cached = cache.get(cacheKey);
    if (cached) {
        console.log(`[news] cache HIT for "${cacheKey}"`);
        return cached;
    }
    console.log(`[news] cache MISS for "${cacheKey}" — fetching from NewsAPI`);

    const query = preferences.join(' OR ');
    const url = `${NEWS_API_URL}?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt`;

    // fetch has no built-in timeout, so we abort manually.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response;
    try {
        response = await fetch(url, {
            headers: { 'X-Api-Key': config.newsApiKey },
            signal: controller.signal,
        });
    } catch (err) {
        // network error or timeout (abort)
        const error = new Error('Could not reach the news service');
        error.status = 503;
        throw error;
    } finally {
        clearTimeout(timer);
    }

    if (!response.ok) {
        // 429 = rate limited -> treat as "try later" (503); everything else 502
        const error = new Error(`News service responded with ${response.status}`);
        error.status = response.status === 429 ? 503 : 502;
        throw error;
    }

    const data = await response.json();
    const articles = data.articles || [];

    // Only successful fetches get cached (errors above throw before reaching here).
    cache.set(cacheKey, articles, config.cacheTtlSeconds);
    return articles;
}

module.exports = { fetchNews };

const newsService = require('../services/newsService');

// Errors thrown by the service (502/503) bubble up to the central error handler
// through the asyncHandler wrapper on the route.
async function getNews(req, res) {
    const news = await newsService.fetchNews(req.user.preferences);
    return res.status(200).json({ news });
}

module.exports = { getNews };

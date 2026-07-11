[![Open in Visual Studio Code](https://classroom.github.com/assets/open-in-vscode-2e0aaae1b6195c2367325f4f02e2d04e9abb55f0b24a779b69b11b9e10269abc.svg)](https://classroom.github.com/online_ide?assignment_repo_id=24223384&assignment_repo_type=AssignmentRepo)

# News Aggregator API

A RESTful API for a personalized news aggregator, built with Node.js and Express.
Users sign up, set news preferences, and fetch articles from [NewsAPI](https://newsapi.org)
based on those preferences. Results are cached to stay within the free tier's limits.

## Features

- Signup / login with password hashing (bcrypt) and JWT auth
- Per-user news preferences (stored in-memory)
- News fetched from NewsAPI based on the logged-in user's preferences
- In-memory caching of news results with a configurable TTL
- Central error handling and a 404 handler

## Setup

```bash
npm install
cp .env.example .env
```

Get a free NewsAPI key at https://newsapi.org (free tier = 100 requests/day) and put it
in `.env` as `NEWS_API_KEY`. Also set a `JWT_SECRET`. The app runs without a key, but
`/news` will just return an empty list.

```bash
npm run dev    # start with nodemon (auto-reload)
npm start      # start normally
npm run test   # run the test suite
```

## Environment variables (`.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | Port to listen on (default 3000) |
| `JWT_SECRET` | Secret used to sign JWTs |
| `NEWS_API_KEY` | Your NewsAPI key |
| `CACHE_TTL_SECONDS` | How long to serve cached news (default 300) |

## Endpoints

All `/news` and `/users/preferences` routes require an
`Authorization: Bearer <token>` header (get the token from login).

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/users/signup` | no | Register with name, email, password, optional preferences |
| POST | `/users/login` | no | Log in, returns a JWT |
| GET | `/users/preferences` | yes | Get your preferences |
| PUT | `/users/preferences` | yes | Update your preferences |
| GET | `/news` | yes | Get news for your preferences |

### Examples

```bash
# signup
curl -X POST localhost:3000/users/signup -H 'Content-Type: application/json' \
  -d '{"name":"Clark Kent","email":"clark@superman.com","password":"Krypt()n8","preferences":["movies","comics"]}'

# login -> copy the token from the response
curl -X POST localhost:3000/users/login -H 'Content-Type: application/json' \
  -d '{"email":"clark@superman.com","password":"Krypt()n8"}'

# fetch news (use the token from login)
curl localhost:3000/news -H "Authorization: Bearer <token>"
```

## Caching & rate limits

NewsAPI's free tier allows only 100 requests/day, so news results are cached in memory,
keyed by the user's preferences. A request within `CACHE_TTL_SECONDS` of the last fetch
is served from the cache (a `cache HIT`/`cache MISS` line is logged so you can see it
working); otherwise a fresh request is made and the cache is updated.

## Project structure

```
app.js              Express app (exported for tests)
src/
  server.js         starts the HTTP server
  config/           loads env vars
  routes/           route definitions
  controllers/      request handlers
  services/         user store, news fetching, cache
  middleware/       auth + error handling
  utils/            validators, async wrapper
```

## Notes

- Users are stored **in-memory**, so they reset when the server restarts (no database).
- Preferences accept any non-empty list of strings.

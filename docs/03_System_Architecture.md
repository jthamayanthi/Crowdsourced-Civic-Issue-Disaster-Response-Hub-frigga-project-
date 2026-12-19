# System Architecture

## High-level view

```text
Browser
  React + React Router
  Axios API wrappers ── Bearer JWT from localStorage
          │
          │ /api (Vite development proxy)
          ▼
  Express API ── middleware: Helmet, CORS, JSON parsing, logging
          │
          ├── Routes → authentication/validation → controllers
          ├── Central not-found and error handlers
          ▼
  Mongoose models → MongoDB
```

The client and server are separate applications. In development the Vite server proxies `/api` requests to `http://localhost:5000`. The client can instead use `VITE_API_URL` to select an API base URL.

## Client

- `client/src/main.jsx` mounts the React application and providers.
- `client/src/App.jsx` defines routes and the shared navigation/footer layout.
- `client/src/pages/` contains screen-level components.
- `client/src/components/` contains shared UI, including the Leaflet map and protected-route component.
- `client/src/hooks/` contains authentication and issue state helpers.
- `client/src/services/api.js` defines Axios wrappers and attaches `Authorization: Bearer <token>` when `cc_token` exists in local storage.
- Client-side route protection improves navigation UX; server middleware remains the security boundary.

## API

- `server/server.js` connects to MongoDB, then starts the HTTP listener.
- `server/app.js` configures middleware, `/api/health`, API route mounts, and centralized error handling.
- `server/routes/` maps HTTP paths to middleware and controller functions.
- `server/middleware/auth.js` verifies tokens and enforces administrator access.
- `server/middleware/validators.js` defines request validation rules.
- `server/controllers/` implements endpoint behavior.
- `server/utils.js` provides API errors and async-handler support.

Route groups are mounted at `/api/auth`, `/api/issues`, and `/api/alerts`.

## Authentication and authorization flow

1. Registration or login returns a signed JWT and a safe user object.
2. The browser stores the JWT in local storage.
3. The Axios request interceptor adds the token as a Bearer authorization header.
4. `protect` verifies the token and looks up the current user; `requireAdmin` restricts responder operations.
5. Issue listing/detail uses optional authentication to personalize `hasUpvoted` and allow `mine=true`.

Tokens default to a seven-day expiry. Password hashes are excluded from normal user queries and omitted from safe user representations.

## Persistence

Mongoose models define the User, Issue, and Alert documents. References connect issues to their reporter and confirmations, and alerts to their creator. Models use timestamps. See [04_Database_Design.md](./04_Database_Design.md).

## Error handling and validation

Express-validator runs before applicable controllers. The shared error middleware maps validation errors, invalid Mongo IDs, duplicate keys, and JWT errors to HTTP responses and JSON. Requests with unknown API paths receive a 404 response.

## External runtime dependencies

- MongoDB must be reachable before the API can start.
- OpenStreetMap map tiles require network access from the browser.
- The test suite uses mongodb-memory-server, which may need to obtain a MongoDB binary on first run.

# Code0 Usage and Local Setup

## Local development setup

### Prerequisites

- Node.js 18 or newer.
- npm.
- A MongoDB instance, local or hosted.

### Configure the API

```powershell
cd server
Copy-Item .env.example .env
```

Set `MONGO_URI` to the intended MongoDB connection string and replace `JWT_SECRET` with a long, random secret. The example defaults are for local development and must not be used as production secrets.

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `5000` | API listening port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/civicconnect` | MongoDB connection |
| `JWT_SECRET` | Development fallback in code | JWT signing key; configure a private value |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed client origin |

Install and start:

```powershell
npm install
npm run dev
```

`npm start` starts the API without nodemon. The API only begins listening after a successful database connection.

### Configure and run the client

In another terminal:

```powershell
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` to `http://localhost:5000`. To use another API base URL, define `VITE_API_URL` for the client build/runtime environment.

### Seed sample data (optional)

From `server`:

```powershell
npm run seed
```

The seed script deletes all existing users, issues, and alerts in the configured database before inserting its demo records. Use it only with a disposable development database.

Seeded login accounts:

| Role | Email | Password |
|---|---|---|
| Responder (`admin`) | `admin@civicconnect.test` | `Admin1234` |
| Resident (`user`) | `user@civicconnect.test` | `User12345` |

These credentials are for local demo use only.

## Build and tests

```powershell
# Client production build
cd client
npm run build

# Server API tests (from server)
cd ..\server
npm test
```

## Code0 usage record

The repository includes `CODE0_LOG.md` as the project-specific record for real Code0 VS Code extension work. At the time these docs were written, its task rows and reflection are blank, so this documentation does not claim that Code0 was used for specific implementation tasks.

When using Code0, record each real task in `CODE0_LOG.md`: the prompt given, what Code0 produced, and what you changed or verified. Do not invent prompts, output, or outcomes. Include corrections and review findings in the log so it reflects the actual development process.

# CivicConnect

**Crowdsourced Civic Issue & Disaster Response Hub**

CivicConnect is a full-stack MERN application where residents can report local civic problems, locate reports on a map, and follow response progress. Responders can update issue statuses and publish disaster alerts.

**Purpose:** Connect residents and responders with a shared place to report, discover, and track community issues.

**Developer:** Thamayanthi J

## Contents

1. [Problem Statement](#problem-statement)
2. [Features and Functionalities](#features-and-functionalities)
3. [Technologies Used](#technologies-used)
4. [Application Architecture](#application-architecture)
5. [Database Design](#database-design)
6. [API Documentation](#api-documentation)
7. [Installation and Setup](#installation-and-setup)
8. [Running the Application](#running-the-application)
9. [Screenshots and Demo](#screenshots-and-demo)
10. [Testing and Debugging](#testing-and-debugging)
11. [Code0 AI Development Experience](#code0-ai-development-experience)
12. [Known Limitations](#known-limitations)
13. [Conclusion](#conclusion)
14. [Additional Documentation](#additional-documentation)

## Problem Statement

Residents may have difficulty sharing timely, location-specific information about flooding, damaged roads, fallen trees, fires, and other local hazards. Reports can be difficult for neighbors to find, and responders need a way to track reported problems and communicate status updates.

CivicConnect is intended for:

- **Residents**, who submit and confirm reports and view local information.
- **Responders/administrators**, who manage issue statuses and publish alerts.
- **Community members**, who can read public reports, alerts, and safety resources.

The application brings reports together in a searchable list and map, while role-based permissions distinguish public reporting from responder actions. It is a community coordination tool, not an emergency dispatch service; call local emergency services for immediate danger.

## Features and Functionalities

- **Authentication and roles:** User registration and login with JWT; passwords are hashed with bcryptjs. Public registration always creates a resident account.
- **Issue CRUD:** Authenticated residents can create reports and edit or delete their own. Administrators can manage any report.
- **Status tracking:** Reports use `open`, `in_progress`, or `resolved` statuses. Only administrators can change status.
- **Search and discovery:** Filter reports by category, severity, status, city, or the current user's reports; search issue text; paginate results; sort by newest, oldest, or confirmations.
- **Community confirmations:** Signed-in users can toggle their confirmation on an issue.
- **Live issue map:** Leaflet and OpenStreetMap display reports that have coordinates. Markers are colored by severity/status.
- **Disaster alerts:** Anyone can read active alerts. Administrators can create, edit, activate/deactivate, and delete alerts.
- **Resources:** The client includes safety guidance, emergency numbers, and volunteer/donation demo forms. These forms do not submit information to a server, and the donation flow does not process payments.
- **Validation and error handling:** Server request validation and Mongoose schema constraints are complemented by client form checks. API errors use JSON with a message and optional field-level details.

## Technologies Used

| Layer | Technologies |
|---|---|
| Database | MongoDB, Mongoose |
| Backend | Node.js, Express.js |
| Frontend | React, React Router, Vite |
| Mapping | Leaflet, React-Leaflet, OpenStreetMap tiles |
| Authentication | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| API / validation | Axios, `express-validator` |
| Server middleware | Helmet, CORS, Morgan |
| Testing | Jest, Supertest, `mongodb-memory-server` |

## Application Architecture

```mermaid
flowchart TD
    Browser["Browser: React UI and React Router"]
    Axios["Axios services: Bearer JWT"]
    Vite["Vite dev server: /api proxy"]
    Express["Express API: routes, validation, auth, controllers"]
    Mongo["MongoDB: Mongoose models"]
    Tiles["OpenStreetMap tile service"]

    Browser --> Axios
    Axios --> Vite
    Vite --> Express
    Express --> Mongo
    Browser --> Tiles
```

### Frontend

The React app defines pages for home, issue list/detail, reporting/editing, alerts, resources, about, login, and registration. Shared components provide navigation, forms, issue cards, protected routes, and maps. Axios wrappers call the API and attach the locally stored JWT when present.

### Backend

Express mounts `/api/auth`, `/api/issues`, and `/api/alerts` route groups. Middleware handles JSON parsing, security headers, CORS, authentication, validation, and centralized errors. Controllers use Mongoose models to read and update MongoDB.

### Application workflow

1. A resident registers or logs in and receives a JWT.
2. The browser sends the JWT as a Bearer token on protected API requests.
3. The API validates input and enforces ownership and role permissions.
4. Mongoose reads or writes users, issues, and alerts in MongoDB.
5. The client presents returned report data in lists, details, and maps.

In development, Vite proxies `/api` requests to `http://localhost:5000`. The client defaults to port `5173`.

## Database Design

Mongoose stores three collections. All schemas include `createdAt` and `updatedAt` timestamps.

### `users`

| Field | Description |
|---|---|
| `name` | Required display name, 2–60 characters |
| `email` | Required unique, normalized email |
| `password` | Required password hash; excluded from normal queries |
| `role` | `user` or `admin`; defaults to `user` |

### `issues`

| Field | Description |
|---|---|
| `title`, `description` | Required report summary and details |
| `category` | `flood`, `pothole`, `fallen_tree`, `fire`, `power_outage`, `water_supply`, `garbage`, or `other` |
| `severity` | `low`, `medium`, or `high`; defaults to `medium` |
| `status` | `open`, `in_progress`, or `resolved`; defaults to `open` |
| `location` | Address, city, and optional latitude/longitude |
| `reporter` | Reference to the reporting user |
| `upvotes` | User references for toggled confirmations |

### `alerts`

| Field | Description |
|---|---|
| `title`, `message` | Alert heading and body |
| `severity` | `info`, `warning`, or `critical` |
| `region` | Area covered by the alert |
| `active` | Whether the alert is active; defaults to `true` |
| `expiresAt` | Optional expiry date |
| `createdBy` | Reference to the administrator who created it |

Issues reference their reporter and confirming users; alerts reference their creator. See [docs/04_Database_Design.md](./docs/04_Database_Design.md) for schema details and indexes.

## API Documentation

Base path: `/api`. Protected routes require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/register` | Public | Register a resident; submitted role is ignored |
| POST | `/api/auth/login` | Public | Authenticate and return a JWT |
| GET | `/api/auth/me` | Authenticated | Return the current user |
| GET | `/api/issues` | Public | List/filter issues |
| GET | `/api/issues/stats` | Public | Counts by status and severity |
| GET | `/api/issues/:id` | Public | Get an issue |
| POST | `/api/issues` | Authenticated | Create an issue |
| PUT | `/api/issues/:id` | Owner/admin | Update issue; status change is admin-only |
| DELETE | `/api/issues/:id` | Owner/admin | Delete issue |
| POST | `/api/issues/:id/upvote` | Authenticated | Toggle confirmation |
| GET | `/api/alerts` | Public | List active, unexpired alerts |
| POST | `/api/alerts` | Admin | Create alert |
| PUT | `/api/alerts/:id` | Admin | Update alert |
| DELETE | `/api/alerts/:id` | Admin | Delete alert |

Issue listing supports `q`, `category`, `severity`, `status`, `city`, `mine`, `sort`, `page`, and `limit`. Sort options are `newest`, `oldest`, and `popular`; popular sorting applies within the selected page. Alerts accept `?all=true` to include inactive and expired records and an optional `severity` filter.

### Example: create an issue

```http
POST /api/issues
Authorization: Bearer <JWT>
Content-Type: application/json
```

```json
{
  "title": "Flooded street near market",
  "description": "Water is blocking traffic near the market.",
  "category": "flood",
  "severity": "high",
  "location": {
    "address": "Market Road",
    "city": "Chennai",
    "lat": 13.08,
    "lng": 80.27
  }
}
```

Example success response (abbreviated):

```json
{
  "success": true,
  "data": {
    "_id": "…",
    "title": "Flooded street near market",
    "status": "open",
    "upvoteCount": 0,
    "hasUpvoted": false
  }
}
```

Example validation error:

```json
{
  "success": false,
  "message": "Title must be 5-100 characters",
  "details": [
    { "field": "title", "message": "Title must be 5-100 characters" }
  ]
}
```

See [docs/05_API_Documentation.md](./docs/05_API_Documentation.md) for request constraints, query semantics, response shapes, and access rules.

## Installation and Setup

### Prerequisites

- Node.js 18 or newer and npm.
- MongoDB running locally or a MongoDB Atlas connection string.
- Git, if cloning the project.

### Clone the repository

```powershell
git clone <repository-url>
cd civicconnect
```

### Install dependencies and configure environment

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Edit `server/.env` as needed:

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | API port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/civicconnect` | MongoDB connection string |
| `JWT_SECRET` | Development fallback | Set a long, private random value |
| `JWT_EXPIRES_IN` | `7d` | Token expiry |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed client origin |

Then install client dependencies:

```powershell
cd ..\client
npm install
```

For deployments where the API is not served through the local Vite proxy, configure `VITE_API_URL` to the API base URL.

> **Warning:** `npm run seed` deletes all users, issues, and alerts in the database referenced by `MONGO_URI` before inserting demo data. Only run it against a disposable development database.

## Running the Application

Open two terminals from the project directory.

**Terminal 1 — backend:**

```powershell
cd server
npm run dev
```

The API connects to MongoDB and listens on `http://localhost:5000`.

**Optional demo data** (run in `server` only on a disposable database):

```powershell
npm run seed
```

Seeded demo accounts:

| Role | Email | Password |
|---|---|---|
| Responder | `admin@civicconnect.test` | `Admin1234` |
| Resident | `user@civicconnect.test` | `User12345` |

Do not use these credentials outside local demonstrations.

**Terminal 2 — frontend:**

```powershell
cd client
npm run dev
```

Open **http://localhost:5173**. Map tiles require an internet connection.

## Screenshots and Demo

Screenshots below were supplied for this project and are included unchanged in [`docs/screenshots/`](./docs/screenshots/).

### Home page

![CivicConnect home page](./docs/screenshots/home.jpeg)

### Report an issue

![Issue reporting form](./docs/screenshots/report-issue.jpeg)

### Live issue map

![Live issue map and filters](./docs/screenshots/live-map.jpeg)

### Disaster alerts

![Disaster alerts page](./docs/screenshots/alerts.jpeg)

### Safety resources

![Safety tips](./docs/screenshots/resources-safety.jpeg)

### Volunteer and donation demo UI

![Volunteer and donation demo forms](./docs/screenshots/resources-volunteer-donate.jpeg)

Volunteer and donation interactions are front-end demonstrations only. Volunteer details are not sent to an API, and no payment is made.

### About and developer information

![About CivicConnect](./docs/screenshots/about.jpeg)

## Testing and Debugging

### Automated test scenarios

The server tests use Jest and Supertest with an isolated `mongodb-memory-server` database. Run them from `server`:

```powershell
npm test
```

Covered scenarios include registration/login and validation; duplicate emails; privilege-escalation prevention; protected profile access; issue creation, listing, filtering, search, pagination, ownership, admin status updates, delete, and confirmation toggles; and admin-only alert creation with public reads.

Expected behavior includes:

- Invalid input returns HTTP 400 with field details.
- Unauthenticated protected calls return HTTP 401.
- Non-owners cannot edit or delete another user's issue.
- Residents cannot change issue status; admins can.
- Public alert listing excludes inactive or expired alerts by default.

**Verification run for this README:** the authentication suite passed. The issue suite had one failure in its text-search assertion: `GET /api/issues?q=tree` returned two records where the test expects one. The other 15 of 16 tests passed. This search-test mismatch remains to be investigated; the README does not claim the full suite passes. The test process may download a MongoDB binary on its first run.

For manual UI testing, register a user, create a report with coordinates, verify the list/map display, try owner and non-owner actions, then test alert management with a responder account. See [docs/06_Testing_Documentation.md](./docs/06_Testing_Documentation.md) for more detail.

## Code0 AI Development Experience

The repository includes [CODE0_LOG.md](./CODE0_LOG.md) to record actual Code0 prompts, generated output, changes made, and reflection. That log currently contains an empty template; no Code0 development activities or suggestions are claimed here because they have not been documented in the project.

For an accurate development report, record **3–5 real activities** in `CODE0_LOG.md`, including:

1. The specific feature, test, or code review task.
2. The prompt actually given to Code0 and a concise account of its suggestion/output.
3. What you independently inspected or tested.
4. What you accepted, changed, or rejected and why.
5. The verified outcome (for example, relevant tests or build command).

Do not fill this section with invented prompts or results.

## Known Limitations

- JWTs are stored in browser `localStorage`; a production deployment should assess safer cookie-based storage and CSRF protections.
- The code has a development fallback JWT secret; production must configure a strong private secret.
- Issue text search uses escaped regular expressions rather than the text index defined on the model.
- Popular sorting is performed only within the returned page; alert results are capped at 50 and are not paginated.
- The client has no automated UI or end-to-end browser test suite.
- Volunteer and donation interactions are demos only: there is no volunteer API or payment processing.
- Notifications and image uploads are not implemented.
- OpenStreetMap tiles and the in-memory test database binary require network access under some conditions.

Potential future improvements include server-backed volunteer registration, payment integration through a trusted provider, notifications, image upload support, globally ranked popular results, and browser-based end-to-end tests.

## Conclusion

CivicConnect brings together a React client, Express API, and MongoDB data layer to demonstrate authenticated community reporting, location-based issue discovery, responder status management, and disaster alerts. The project applies practical full-stack concepts including REST APIs, validation, role-based authorization, document modeling, mapping, and isolated API testing.

## Additional Documentation

- [Project overview](./docs/01_Project_Overview.md)
- [Requirements](./docs/02_Requirements.md)
- [System architecture](./docs/03_System_Architecture.md)
- [Database design](./docs/04_Database_Design.md)
- [API documentation](./docs/05_API_Documentation.md)
- [Testing documentation](./docs/06_Testing_Documentation.md)
- [Code0 usage and local setup](./docs/07_Code0_Usage.md)
- [Known limitations](./docs/08_Known_Limitations.md)

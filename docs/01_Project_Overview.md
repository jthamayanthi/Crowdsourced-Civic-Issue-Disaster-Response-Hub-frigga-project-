# CivicConnect — Project Overview

## Purpose

CivicConnect is a web application for residents to report civic and disaster-related issues, find reports on a map, and confirm reports submitted by others. Responders with administrator accounts can update issue status and publish public alerts.

## Main capabilities

- Register and sign in as a resident.
- Create, browse, search, filter, edit, and delete issue reports.
- Confirm or withdraw a confirmation (upvote) on an issue.
- View issue locations on a Leaflet map using OpenStreetMap tiles.
- Read active disaster alerts; administrators can create, edit, activate/deactivate, and delete alerts.
- Review issue counts grouped by status and severity.

## Technology

| Area | Technologies |
|---|---|
| Client | React 18, React Router, Axios, Leaflet, React-Leaflet, Vite |
| API | Node.js, Express 4 |
| Persistence | MongoDB with Mongoose |
| Authentication | JSON Web Tokens and bcryptjs password hashing |
| Validation and middleware | express-validator, Helmet, CORS, Morgan |
| API tests | Jest, Supertest, mongodb-memory-server |

## Repository layout

```text
client/
  src/
    components/   Reusable UI, including issue cards, map, forms, and navigation
    data/         Client-side demo alert data
    hooks/        Authentication, issue data, and debounce hooks
    pages/        Routed screens
    services/     Axios client and API wrappers
    utils/        Formatting helpers
server/
  config/         Environment and database configuration
  controllers/    Request handlers and application behavior
  middleware/     Authentication, validation, and error handling
  models/         Mongoose User, Issue, and Alert models
  routes/         Express route declarations
  scripts/        Database seed script
  tests/          Jest/Supertest API tests
docs/             Project documentation
```

## Local development

The client and API run as separate processes. The API defaults to port 5000 and the Vite client to port 5173. For installation, configuration, seed data, and commands, see [07_Code0_Usage.md](./07_Code0_Usage.md) and the project [README](../README.md).

## Scope

The current application focuses on issue reporting, status tracking, map display, and alerts. File uploads, notifications, and donation processing are not implemented.

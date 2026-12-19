# Testing Documentation

## Test stack

The server uses Jest and Supertest. Tests start an isolated MongoDB instance with mongodb-memory-server, so they do not require the development database. The suite sets `NODE_ENV=test` and a test JWT secret.

## Run the tests

From the server directory:

```powershell
npm test
```

The package script runs `jest --runInBand --forceExit`; Jest has a 60-second test timeout configured. On a first run, mongodb-memory-server may download a MongoDB binary.

## Current coverage

The API tests cover:

- Registration, safe user responses, validation, duplicate email handling, and ignoring client-supplied roles.
- Login success/failure and protection of `/api/auth/me`.
- Issue creation authorization and validation.
- Issue list/detail, category/severity filters, search, and pagination.
- Invalid and missing issue IDs.
- Owner/admin edit and delete permissions, including admin-only status changes.
- Issue confirmation toggle behavior.
- Admin-only alert creation and public alert reads, including inactive-alert filtering.

Tests live in `server/tests/auth.test.js` and `server/tests/issues.test.js`, with shared setup and helpers in `server/tests/`.

## Not currently covered

There are no client-side automated tests or end-to-end browser tests in the package configuration. The API suite does not comprehensively test every alert update/delete field or all issue list sort/filter combinations. Manual UI smoke testing is therefore still useful.

## Suggested manual smoke test

1. Start MongoDB, the API, and the Vite client.
2. Register a resident and sign in.
3. Create an issue with valid coordinates and confirm it appears in the list and map.
4. Verify a resident can edit/delete their own report but cannot change status or modify another resident's report.
5. Sign in with a seeded responder account, change a report status, and create/deactivate an alert.
6. Verify anonymous visitors can read public issues and active alerts.

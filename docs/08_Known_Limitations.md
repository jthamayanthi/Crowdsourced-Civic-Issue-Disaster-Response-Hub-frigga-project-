# Known Limitations

This document records limitations visible in the current implementation. It is not a security or production-readiness certification.

## Product and feature scope

- Issue image/file uploads are not implemented.
- There are no push/email notifications for new reports, status updates, or alerts.
- Donation and payment flows are out of scope.
- There is no separate responder dashboard documented in the client routes; responder capabilities are provided through role-gated API operations and the available screens.

## Authentication and security

- The browser stores JWTs in `localStorage`. This is convenient for development but exposes tokens to script access if an XSS issue exists. A production design should evaluate httpOnly, Secure, SameSite cookies and CSRF protections.
- The server configuration has a development fallback JWT secret. Production deployments must configure a strong private `JWT_SECRET`.
- Seeded administrator credentials are public demo credentials and must never be reused in production.
- The application has no documented production deployment hardening, monitoring, rate limiting, backup, or key-rotation procedures.

## Search, sorting, and scale

- Issue text search uses an escaped case-insensitive regular expression over title, description, and address. The text index defined on the model is not used by this search controller; large datasets may require a different search strategy.
- `sort=popular` is applied in memory after MongoDB has selected the requested page. It sorts within the page, not globally across every result.
- Issue list pagination is capped at 50 records per request. Alert listing is capped at 50 records and does not provide pagination.
- Issue statistics are global aggregates and are not scoped to the current list filters.

## Data behavior and validation

- A public request with `mine=true` has no authenticated user context and therefore returns the ordinary public list rather than an authorization error.
- Alert expiry is evaluated when listing alerts; alerts are not automatically deleted when expired.
- Update validation for alert fields is not as comprehensive as create validation: for example, the route validator does not validate `expiresAt` on update. Mongoose still enforces schema constraints on save.
- The client bundle and API have no configured client-side automated or browser end-to-end test suite.

## External services and operations

- Leaflet displays OpenStreetMap tiles and needs browser network access to the tile service. Availability and usage depend on that external provider's service terms.
- The test database helper can download a MongoDB binary through mongodb-memory-server on first use.
- Development configuration assumes the Vite client and API are available at their default local origins unless environment variables are changed.

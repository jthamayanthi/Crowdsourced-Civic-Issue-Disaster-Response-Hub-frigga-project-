# Requirements

## User roles

### Resident (`user`)

- Register and sign in.
- Browse and filter public issue reports and alerts.
- Submit an issue with a title, description, category, severity, and location.
- Edit or delete their own issue reports.
- Confirm or remove their confirmation from an issue.
- View issue status but cannot change it.

### Responder (`admin`)

- Has the resident's authenticated capabilities.
- Edit or delete any issue report.
- Change issue status.
- Create, edit, activate/deactivate, and delete disaster alerts.

Public registration always creates a `user`; a role supplied in the registration body is ignored. Administrator accounts must be provisioned outside public registration, for example with the seed script.

## Functional requirements

1. **Authentication:** Register and log in using email and password; authenticated calls use a Bearer JWT. Provide a current-user endpoint.
2. **Issue management:** Store issue content, category, severity, status, reporter, location, confirmations, and timestamps.
3. **Issue discovery:** List and view reports; support category, severity, status, city, text, and owner filters, sorting, and pagination.
4. **Issue authorization:** Only the owner or an administrator can edit/delete a report. Only administrators can change status.
5. **Confirmations:** Authenticated users can toggle their confirmation on an issue.
6. **Alerts:** Anyone can read active, unexpired alerts. Administrators manage alert content and activation.
7. **Statistics:** Expose aggregate report counts by status and severity.
8. **Validation and errors:** Validate request fields, return structured JSON errors, and avoid returning password hashes in user responses.
9. **Client experience:** Provide routed pages for home, issue list/detail/report/edit, alerts, resources, about, login, and registration.

## Input constraints

| Entity | Field | Requirement |
|---|---|---|
| User | name | Required, 2–60 characters |
| User | email | Required valid email; normalized |
| User | password | At least 8 characters, including a letter and a number |
| Issue | title | Required, 5–100 characters |
| Issue | description | Required, 10–1000 characters |
| Issue | category | `flood`, `pothole`, `fallen_tree`, `fire`, `power_outage`, `water_supply`, `garbage`, or `other` |
| Issue | severity | `low`, `medium`, or `high`; defaults to `medium` |
| Issue | status | `open`, `in_progress`, or `resolved`; defaults to `open` |
| Issue | location.address | Required, 3–200 characters |
| Issue | location.city | Required, 2–80 characters |
| Issue | location.lat/lng | Optional; latitude -90 to 90, longitude -180 to 180 |
| Alert | title | Required, 3–100 characters |
| Alert | message | Required, 5–500 characters |
| Alert | severity | `info`, `warning`, or `critical`; defaults to `warning` |
| Alert | region | Required, 2–80 characters |
| Alert | expiresAt | Optional ISO 8601 date |

## Non-functional requirements and safeguards

- Use bcryptjs with 10 salt rounds for passwords.
- Sign authentication tokens with a configurable secret and expiry.
- Apply Helmet security headers, configured CORS, and a 100 KB JSON body limit.
- Enforce authorization in the API, not only in the client.
- Validate API inputs and enforce model-level constraints.
- Return the common error shape `{ "success": false, "message": "...", "details": [...] }` where field details apply.

## Out of scope

Image uploads, push/email notifications, donation/payment flows, and production-grade deployment operations are not part of the current implementation.

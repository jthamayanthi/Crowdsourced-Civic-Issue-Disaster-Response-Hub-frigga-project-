# API Documentation

Base path: `/api`. The API returns JSON. Protected endpoints require `Authorization: Bearer <JWT>`.

## Common responses

Successful responses generally include `success: true`. Errors use:

```json
{
  "success": false,
  "message": "Readable error description",
  "details": [{ "field": "title", "message": "Title must be 5-100 characters" }]
}
```

`details` is included when validation field errors are available. Common status codes are 400 (invalid input/ID), 401 (missing/invalid authentication), 403 (not authorized), 404 (not found), 409 (duplicate value), and 500 (unexpected server error).

## Health

| Method | Path | Access | Behavior |
|---|---|---|---|
| GET | `/api/health` | Public | Returns `{ "success": true, "status": "ok" }` |

## Authentication

| Method | Path | Access | Request body / query |
|---|---|---|---|
| POST | `/api/auth/register` | Public | `{ "name", "email", "password" }`; any supplied role is ignored |
| POST | `/api/auth/login` | Public | `{ "email", "password" }` |
| GET | `/api/auth/me` | Authenticated | No body |

Registration returns 201; successful login returns 200. Both return `{ success, token, user }`. `/me` returns `{ success, user }`. User responses do not include a password.

## Issues

| Method | Path | Access | Behavior |
|---|---|---|---|
| GET | `/api/issues` | Public; optional Bearer token | List and filter issues |
| GET | `/api/issues/stats` | Public | Counts grouped by status and severity |
| GET | `/api/issues/:id` | Public; optional Bearer token | Get one issue |
| POST | `/api/issues` | Authenticated | Create issue; reporter is the authenticated user |
| PUT | `/api/issues/:id` | Owner or admin | Partially update issue; status is admin-only |
| DELETE | `/api/issues/:id` | Owner or admin | Delete issue |
| POST | `/api/issues/:id/upvote` | Authenticated | Toggle the current user's confirmation |

### Issue list query parameters

| Parameter | Meaning |
|---|---|
| `q` | Case-insensitive partial match against title, description, and location address |
| `category` | Exact category filter |
| `severity` | Exact severity filter |
| `status` | Exact status filter |
| `city` | Case-insensitive exact city match |
| `mine=true` | Restrict to the authenticated user's reports; has no effect for anonymous requests |
| `sort` | `newest` (default), `oldest`, or `popular` |
| `page` | Page number; defaults to 1 and values below 1 are raised to 1 |
| `limit` | Page size; defaults to 9 and is clamped to 1–50 |

The list response is `{ success, data, pagination: { page, limit, total, pages } }`. Issue responses include the populated reporter name, `upvoteCount`, and viewer-specific `hasUpvoted`; the raw `upvotes` array is omitted.

`popular` sorting sorts the returned page by confirmation count after database pagination. It does not rank all matching issues globally. Newest and oldest are sorted by creation time in the database.

Issue creation body:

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

Update accepts any subset of `title`, `description`, `category`, `severity`, `location`, and (admin only) `status`.

Statistics response shape:

```json
{
  "success": true,
  "data": {
    "byStatus": { "open": 4, "resolved": 2 },
    "bySeverity": { "high": 1, "medium": 3, "low": 2 }
  }
}
```

Only groups with existing records are included.

## Alerts

| Method | Path | Access | Behavior |
|---|---|---|---|
| GET | `/api/alerts` | Public | List active, unexpired alerts (maximum 50) |
| GET | `/api/alerts?all=true` | Public | Include inactive and expired alerts |
| GET | `/api/alerts?severity=critical` | Public | Filter by severity |
| POST | `/api/alerts` | Admin | Create an alert |
| PUT | `/api/alerts/:id` | Admin | Update alert fields |
| DELETE | `/api/alerts/:id` | Admin | Delete alert |

Create accepts `title`, `message`, `severity`, `region`, and optional `expiresAt`. The API sets `createdBy` from the authenticated user. Update accepts `title`, `message`, `severity`, `region`, `active`, and `expiresAt`. Alert list responses are `{ success, data }`, ordered newest first.

## Authorization summary

- Public reads: health, issue list/detail/stats, and alerts.
- Any registered user: issue creation and confirmation toggles.
- Issue owner or admin: issue update/delete.
- Admin only: issue status changes and alert management.
- Public registration cannot create an admin.

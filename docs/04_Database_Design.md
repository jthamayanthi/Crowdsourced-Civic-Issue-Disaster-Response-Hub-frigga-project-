# Database Design

The application persists data in MongoDB through Mongoose. Model timestamps add `createdAt` and `updatedAt` to all three collections.

## User

Collection: `users`

| Field | Type | Constraints / behavior |
|---|---|---|
| `name` | String | Required, trimmed, 2–60 characters |
| `email` | String | Required, unique, lowercased, trimmed |
| `password` | String | Required, minimum 8 characters, excluded from normal queries; hashed with bcryptjs before save |
| `role` | String | `user` or `admin`; defaults to `user` |

User references:

- `Issue.reporter` references a User.
- `Issue.upvotes` contains User references.
- `Alert.createdBy` references a User.

The safe user response contains `id`, `name`, `email`, and `role`, not the password.

## Issue

Collection: `issues`

| Field | Type | Constraints / behavior |
|---|---|---|
| `title` | String | Required, trimmed, 5–100 characters |
| `description` | String | Required, trimmed, 10–1000 characters |
| `category` | String | Required enum: `flood`, `pothole`, `fallen_tree`, `fire`, `power_outage`, `water_supply`, `garbage`, `other` |
| `severity` | String | `low`, `medium`, or `high`; default `medium` |
| `status` | String | `open`, `in_progress`, or `resolved`; default `open` |
| `location.address` | String | Required, trimmed, maximum 200 characters |
| `location.city` | String | Required, trimmed, maximum 80 characters |
| `location.lat` | Number | Optional; -90 to 90 |
| `location.lng` | Number | Optional; -180 to 180 |
| `reporter` | ObjectId reference | Required User |
| `upvotes` | Array of ObjectId references | User confirmations; initially empty |

Indexes:

- Text index on title, description, and `location.address`.
- Compound index on status, severity, category, and descending `createdAt`.

The list controller currently implements text search with an escaped case-insensitive regular expression, not MongoDB text search.

## Alert

Collection: `alerts`

| Field | Type | Constraints / behavior |
|---|---|---|
| `title` | String | Required, trimmed, 3–100 characters |
| `message` | String | Required, trimmed, 5–500 characters |
| `severity` | String | `info`, `warning`, or `critical`; default `warning` |
| `region` | String | Required, trimmed, maximum 80 characters |
| `active` | Boolean | Defaults to `true` |
| `expiresAt` | Date | Optional |
| `createdBy` | ObjectId reference | Required User |

The public default alert list includes only alerts that are active and either have no expiry or expire in the future. Passing `all=true` disables those active/expiry filters.

## Relationships

```text
User 1 ─── * Issue       (Issue.reporter)
User * ─── * Issue       (Issue.upvotes)
User 1 ─── * Alert       (Alert.createdBy)
```

These are references rather than embedded snapshots; controllers populate the reporter's name when returning issue records.

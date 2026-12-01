# Backend

NestJS API backed by MySQL through TypeORM.

## Setup

1. If `.env` does not exist, copy `.env.example` to `.env`. Otherwise, merge
   the MySQL variables from `.env.example` into the existing file so its
   authentication and mail settings are preserved. Set `MYSQL_PASSWORD` and
   `MYSQL_ROOT_PASSWORD`.
2. Start the database from this directory:

   ```bash
   docker compose up -d
   ```

3. Install dependencies and start the API:

   ```bash
   npm install
   npm run start:dev
   ```

`MYSQL_SYNCHRONIZE=true` creates and updates tables automatically for local
development. For production, use a managed schema or migrations and disable
synchronization. Existing MongoDB data must be migrated separately before
switching application traffic to MySQL.

Run the idempotent TypeORM/MySQL category seed with:

```bash
npm run seed:categories
```

It reads the MySQL connection settings from `backend/.env`, upserts the
provided category IDs, and reports inserted and modified counts.

Run the TypeORM/MySQL product seed with `npm run seed:products`. It upserts
products by `_id`, preserves optional identifiers and timestamps, and records
the supplied product image through the existing `uploads` entity.

Run the TypeORM/MySQL store seed with `npm run seed:stores`. It converts the
provided Extended JSON IDs and idempotently upserts the five store records by
`_id`.

## Admin and checkout APIs

Except for the public page-policy lookup, page, coupon, upload, and checkout
endpoints require a bearer access token. Page, coupon, and media management
endpoints additionally require an `ADMIN` or `STAFF` role. Page policies can
grant access by role or user ID; groups are not modeled in the current user
schema.

- `GET /api/v1/pages/access-policy?slug=...` is public and reports whether a
  route is restricted. Authenticated `GET /api/v1/pages/access-check?slug=...`
  evaluates the current user's role and ID.
- `POST /api/v1/coupons/validate` validates a voucher for a non-negative
  subtotal. `POST /api/v1/orders` recalculates product prices, coupon limits,
  discounts, and the final total from the authenticated user's active cart.
- `GET`/`POST`/`PATCH`/`DELETE /api/v1/coupons` provide admin CRUD.
- `POST /api/v1/uploads/files` accepts up to 50 image files (10 MB each) and
  associates them with a product or page. A page upload also sets its banner
  URL through the page API.

The `per_user_limit`, page access, and banner fields are added to the existing
TypeORM entities. Local development updates them through schema synchronization;
production deployments must apply an equivalent database migration before
deploying this code.

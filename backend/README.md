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

## Social authentication

The public `POST /api/v1/auth/oauth` endpoint accepts a Google or Facebook
provider access token, verifies the profile with that provider, and returns the
same Lyys access-token response as password login. It creates a user for a new
verified email or links the verified email to an existing active account.
Configure both provider client ID and client secret in the frontend runtime;
the backend validates each provider token before issuing its own JWT.

## News feed

Set `NEWS_RSS_URL` in `.env` to the Google News RSS query for Vietnamese eyewear
and fashion articles. The public `GET /api/v1/news` endpoint reads and parses
that feed, extracts images from RSS media/enclosure and embedded article
content, and uses a bounded HTTPS OpenGraph lookup when an item has no image.
It returns the latest 30 articles and reports a service-unavailable error if
the feed cannot be reached or is invalid.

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

Run `npm run seed:about-media` to ensure the About content page exists and to
register each supported image in `uploads/about/` as page media. The command is
safe to repeat and associates media with the `about` page without creating
duplicate upload rows. The About page uses those same backend-served images.

## Admin and checkout APIs

Except for the public page-policy and media-placement lookups, page, coupon,
upload, and checkout endpoints require a bearer access token. Page, coupon,
and media management endpoints additionally require an `ADMIN` or `STAFF`
role. Page policies can grant access by role or user ID; groups are not
modeled in the current user schema.

- `GET /api/v1/pages/access-policy?slug=...` is public and reports whether a
  route is restricted. Authenticated `GET /api/v1/pages/access-check?slug=...`
  evaluates the current user's role and ID.
- `POST /api/v1/coupons/validate` validates a voucher for a non-negative
  subtotal. `POST /api/v1/orders` recalculates product prices, coupon limits,
  discounts, and the final total from the authenticated user's active cart.
  Checkout accepts optional `selected_product_ids`; only those active-cart
  products are ordered and removed. It creates an invoice and payment record in
  the same transaction, then emails the invoice to the account email address.
- Admin/staff `GET /api/v1/invoices` supports `payment_status` and
  `payment_method` filters. `GET /api/v1/invoices/:id` is limited to the invoice
  owner or staff, and `PATCH /api/v1/invoices/:id/payment-status` updates the
  payment and corresponding order payment status.
- Authenticated `GET /api/v1/wishlist`, `POST /api/v1/wishlist` (body:
  `product_id`), and `DELETE /api/v1/wishlist/:productId` manage the current
  user's saved products.
- `GET`/`POST`/`PATCH`/`DELETE /api/v1/coupons` provide admin CRUD.
- `POST /api/v1/uploads/files` accepts up to 50 image files (10 MB each) and
  associates them with a product or page. Page-route uploads must include
  the route registry ID as `page_id`, plus `route` and `slot_key`; the first
  image is saved as the active placement while all uploaded images remain in
  the media library.
- Public `GET /api/v1/pages/placements?route=%2Fauth%2Fregister&slot_key=auth-visual`
  returns the active Register visual image, or `null` when the slot is empty.

The `per_user_limit`, page access, and banner fields are added to the existing
TypeORM entities. Local development updates them through schema synchronization;
production deployments must apply an equivalent database migration before
deploying this code.
For route-based media, apply `migrations/001_page_image_placements.sql` before
deploying; it creates the MySQL table used by Admin upload and the Register
image slot.

## Page routes and MySQL inventory

Before deploying, select the application schema in MySQL Workbench and execute
these files in numeric order:

1. `sql/01_tables.sql` creates the route table and applies repeatable column
   additions, including store-location fields.
2. `sql/02_seed_pages.sql` migrates legacy route policies and seeds current
   application pages.
3. `sql/03_views.sql` creates inventory and transaction reporting views.
4. `sql/04_triggers.sql` installs protected-route and inventory triggers.
5. `sql/05_procedures.sql` installs atomic stock movement procedures.

The scripts use MySQL Server 8.0.26-compatible syntax; this project’s
`docker-compose.yml` uses MySQL 8.4. MySQL Workbench is the client used to run
the scripts. Back up production data and review the scripts before running
them; do not rely on TypeORM synchronization to create routines or views.

The application no longer seeds routes from TypeScript. `page_routes` is the
live route registry: route policy checks resolve static and dynamic paths from
that table, and the Admin Page Management **Route ứng dụng** tab reads and
manages the same records. The `is_system_route` and `is_protected` columns are
honored by the API; database triggers also prevent protected routes from being
moved or deleted. To add a newly deployed Next.js route, insert its title and
path into `page_routes` in Workbench or use the admin UI.

Store locations are kept in the existing `stores` table. `location_type`
distinguishes stores, branches, and warehouses; `parent_store_id` can associate
a branch or warehouse with a parent location. Contact details, operating hours,
and active status are editable in the Admin **Cửa hàng và kho** page.

Admin order management follows the persisted order status enum: the active
queue contains pending, confirmed, and processing orders; the archive contains
completed and cancelled orders. Both views support status/payment/shipping
filters, search, detail views, and order-status updates.

Stock-in/out writes are performed by `sp_stock_in_batch` and
`sp_stock_out_batch`. Each procedure owns a transaction; any invalid row rolls
back the entire batch. Ledger triggers update `product_variants.stock` and the
matching `inventory` row. Stock-out insert and stock-decrease triggers enforce
at least five remaining units and raise a MySQL `45000` error naming the item.
The API only serializes request records and calls the procedures; it reads
transaction details and chart aggregates from the SQL views.

Useful Workbench queries:

```sql
SELECT * FROM page_routes ORDER BY route_path;
SELECT * FROM v_stock_in_transactions ORDER BY occurred_at DESC;
SELECT * FROM v_stock_out_transactions ORDER BY occurred_at DESC;
SELECT * FROM v_stock_in_daily_analytics;
SELECT * FROM v_stock_out_daily_analytics;
SELECT * FROM v_stock_in_supplier_analytics;
SELECT * FROM v_stock_out_supplier_analytics;
```

Stock-in and stock-out endpoints are restricted to admin/staff users:

- `GET /api/v1/pages/routes` lists application route records;
- `POST /api/v1/pages/routes`, `PATCH /api/v1/pages/routes/:id`, and
  `DELETE /api/v1/pages/routes/:id` manage unprotected routes;
- `GET /api/v1/stores/manage` lists active and inactive locations for
  admin/staff; the existing `POST /api/v1/stores`,
  `PATCH /api/v1/stores/:id`, and `DELETE /api/v1/stores/:id` routes manage
  location records;
- `GET /api/v1/orders?group=active|closed` lists the corresponding order
  section. Optional `status`, `payment_status`, `shipping_status`, and `search`
  query parameters filter results; `PATCH /api/v1/orders/:id` updates the order
  or shipping status;
- `GET /api/v1/stock-in` and `GET /api/v1/stock-out` query transaction views;
- `GET /api/v1/stock-in/variants` and `/api/v1/stock-out/variants` query the
  inventory view;
- `GET /api/v1/stock-in/analytics` and `/api/v1/stock-out/analytics` query the
  daily and distribution views;
- `POST /api/v1/stock-in` and `POST /api/v1/stock-out` call the batch
  procedures with one record; the `/import` endpoints pass the complete
  `{ "records": [...] }` batch to MySQL.

To enter a batch directly in Workbench, use
`CALL sp_stock_in_batch(JSON_ARRAY(JSON_OBJECT('variant_id', '<24-char-id>',
'quantity', 10)), '<operator-id>');` or the corresponding
`sp_stock_out_batch` procedure. The stock-out procedure rejects any batch that
would leave a variant below five units.

Invoice emails use `MAIL_USER`, `MAIL_PASSWORD`, and the SMTP settings in
`.env` (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, and optional `MAIL_FROM`).
Templates are loaded relative to the compiled mail module; Nest copies
`src/mail/templates` into `dist/mail/templates` during a build. Checkout
succeeds if delivery fails; the backend logs the delivery failure. The
frontend can generate bank transfer QR codes with the
optional `NEXT_PUBLIC_VIETQR_BANK_ID`, `NEXT_PUBLIC_VIETQR_ACCOUNT_NUMBER`, and
`NEXT_PUBLIC_VIETQR_ACCOUNT_NAME` values. Without these values, the displayed
QR contains the unique invoice code, order code, and exact amount but does not
identify a receiving bank account. `NEXT_PUBLIC_MOMO_PAYMENT_URL` can point to
a hosted MoMo checkout URL that accepts `amount`, `orderId`, and `orderInfo`
query parameters; without it, the MoMo QR is a unique invoice reference rather
than a payable gateway code.

## Product reviews and likes

Product reviews are tied to the authenticated user and product. Ratings must be
between 1 and 5, and review text must contain 2–2000 characters. Each user may
submit one review per product. Product hearts and review likes are stored
separately with unique user/entity indexes.

- `GET /api/v1/reviews/product/:productId` is public and returns approved
  reviews, author names, average rating, and product heart counts. An optional
  bearer token adds the current user's like state.
- `POST /api/v1/reviews` creates a review for the authenticated user.
- `POST /api/v1/reviews/product/:productId/like` toggles a product heart.
- `POST /api/v1/reviews/:id/like` toggles a review like.
- `GET /api/v1/reviews`, `PATCH /api/v1/reviews/:id`, and
  `DELETE /api/v1/reviews/:id` are limited to admin/staff users. Updating
  `is_approved` controls whether a review is shown publicly.

The review approval field and `product_likes` / `review_likes` tables are
TypeORM entities. Local development creates them when schema synchronization is
enabled; production deployments must apply an equivalent database migration
before enabling the new endpoints.

## Production Docker image

Build from the backend directory with `docker build -t lyys-backend .`. Run it
with production environment variables and a persistent volume mounted at
`/app/uploads` so user-uploaded media survives container replacement. The API
binds to `0.0.0.0` and uses the hosting platform's `PORT` (default `3000`).
The image includes existing uploads, including the About page assets. To seed
About media from the built image, pass the MySQL environment variables and run
`node dist/database/seed-about-media.js` before switching traffic.

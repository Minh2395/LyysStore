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
  associates them with a product or page. A page upload also sets its banner
  URL through the page API.

The `per_user_limit`, page access, and banner fields are added to the existing
TypeORM entities. Local development updates them through schema synchronization;
production deployments must apply an equivalent database migration before
deploying this code.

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

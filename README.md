<div align="center">
  <img src="backend/uploads/logos/logo.png" alt="Lyys Store — better look for you" width="460">
  <p><strong>Better look for you.</strong></p>
  <p>Full-stack eyewear storefront and store-management platform.</p>
</div>

<div align="center">

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs)](https://nestjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

</div>

## Contents

- [Project overview](#project-overview)
- [Features](#features)
- [Technology](#technology)
- [Repository structure](#repository-structure)
- [Local setup](#local-setup)
- [Database setup](#database-setup)
- [Run and validate](#run-and-validate)
- [Production notes](#production-notes)
- [License](#license)

## Project overview

Lyys Store is an eyewear e-commerce application with a customer storefront and
an administrative dashboard. It is organized as two applications:

- **Frontend:** Next.js App Router, React, and TypeScript.
- **Backend:** NestJS REST API, using TypeORM with MySQL.
- **Database:** MySQL stores application data; SQL views, triggers, and stored
  procedures support page-route management and inventory operations.

The backend API uses the `/api/v1` prefix and serves uploaded media under
`/uploads`. The repository's Docker Compose file starts **MySQL only**; the
frontend and API are run separately during local development.

## Features

### Storefront and accounts

- Browse eyewear, product categories, material/shape groupings, and collections.
- Product details include variants, stock information, reviews, and related
  products.
- Cart, coupon validation, checkout, invoices, and optional payment hand-off
  settings.
- A persistent wishlist with square (1:1) product image cards.
- Responsive home, product, cart, checkout, profile, order, store, policy, and
  informational pages.
- Login, registration, account verification, forgot-password, and password
  change views.
- Credentials login plus optional Google and Facebook OAuth. Social providers
  are enabled when their frontend client ID and secret are configured.

### Blog and news

- A Lyys Store blog with an index, category filters, search, and static article
  pages.
- A news page backed by a configurable RSS feed (`NEWS_RSS_URL`). The API parses
  feed items and image metadata and returns recent articles.

### Admin dashboard

- Manage products, variants, categories, users, coupons, reviews, invoices,
  uploads, and analytics.
- Manage application page routes and access policies through the MySQL
  `page_routes` registry.
- Associate active images with page/slot placements in
  `page_image_placements`, and manage uploaded media from the dashboard.
- Separate order queues for active orders and completed/cancelled orders.
- Manage stores, branches, and warehouses.
- Record Stock In and Stock Out, import batches from Excel, and review inventory
  charts backed by SQL views.
- MySQL triggers and batch procedures enforce inventory rules, including a
  minimum remaining stock of **5 units** for stock-out operations.

## Technology

Badges below describe the principal runtime stack. The package manifests list
the full dependency versions.

### Frontend

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Ant Design](https://img.shields.io/badge/Ant_Design-6-1677FF?logo=antdesign)](https://ant.design/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Auth.js](https://img.shields.io/badge/Auth.js-5-000000)](https://authjs.dev/)

The frontend also uses `@ant-design/icons`, `react-icons`, `@e965/xlsx` for
spreadsheet handling, `animejs` for selected animations, and `query-string`.
Styling is primarily component CSS, with Tailwind CSS/PostCSS available in the
toolchain.

### Backend

[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs)](https://nestjs.com/)
[![TypeORM](https://img.shields.io/badge/TypeORM-0.3-E83524)](https://typeorm.io/)
[![Passport](https://img.shields.io/badge/Passport.js-Auth-34E27A?logo=passport)](https://www.passportjs.org/)
[![JWT](https://img.shields.io/badge/JWT-Tokens-000000?logo=jsonwebtokens)](https://jwt.io/)

Other backend libraries include `mysql2`, `class-validator`,
`class-transformer`, `bcrypt`, Multer, Nest mailer/Nodemailer, `dayjs`,
`api-query-params`, RxJS, and `uuid`.

### Database and SQL

[![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)
[![SQL](https://img.shields.io/badge/SQL-Views%20%7C%20Triggers%20%7C%20Procedures-4479A1)](backend/sql/)

TypeORM maps the application entities to MySQL. The SQL scripts add route and
media-placement schema, seed routes, define inventory views, and install the
database-side triggers and batch procedures. MySQL Workbench is a convenient
client for applying and inspecting these scripts.

> **Database note:** MySQL is the active application database. The backend
> example environment still contains a legacy `MONGODB_URI` placeholder for
> migration compatibility; the current backend does not use Mongoose or MongoDB
> for application persistence.

### DevOps and quality tools

[![Node.js](https://img.shields.io/badge/Node.js-20.9%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)
[![ESLint](https://img.shields.io/badge/ESLint-9-4B32C3?logo=eslint&logoColor=white)](https://eslint.org/)
[![Jest](https://img.shields.io/badge/Jest-30-C21325?logo=jest&logoColor=white)](https://jestjs.io/)

The root `dev` script uses `concurrently` to run the frontend and backend
development servers together.

## Repository structure

```text
LyysStore/
├── backend/
│   ├── src/
│   │   ├── auth/                 # Credentials, JWT, and OAuth integration
│   │   ├── database/             # TypeORM entities and seed helpers
│   │   ├── mail/                 # Email module and templates
│   │   └── modules/              # Products, orders, inventory, pages, etc.
│   ├── sql/                      # MySQL schema, views, triggers, procedures
│   ├── scripts/                  # Category, product, and store seed scripts
│   ├── lyysstore_backup.sql      # Full MySQL database snapshot
│   ├── test/                     # API end-to-end tests
│   ├── uploads/                  # Served media, including the Lyys Store logo
│   ├── Dockerfile
│   ├── docker-compose.yml        # MySQL service only
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/                   # Public static assets
│   ├── src/
│   │   ├── app/                  # App Router pages and route groups
│   │   ├── components/           # Storefront, auth, and admin UI
│   │   ├── library/              # Shared React context/providers
│   │   ├── static/css/           # Component and page styles
│   │   ├── utils/                # API, actions, and SEO helpers
│   │   └── types/
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── .github/                      # Repository workflows/configuration
├── .vscode/                      # Workspace settings
├── package.json                  # Root development command
├── package-lock.json
├── LICENSE.md
└── README.md
```

The storefront logo shown above is stored at
[`backend/uploads/logos/logo.png`](backend/uploads/logos/logo.png). Uploaded
backend media is served from the `/uploads` URL path.

### MySQL scripts

Run the numbered scripts in this order against the application database:

1. `backend/sql/01_tables.sql` — route and image-placement tables plus
   repeatable schema additions required by page and inventory management.
2. `backend/sql/02_seed_pages.sql` — migrate/seed application page routes.
3. `backend/sql/03_views.sql` — inventory, transaction, and analytics views.
4. `backend/sql/04_triggers.sql` — protected-route and inventory constraints.
5. `backend/sql/05_procedures.sql` — atomic Stock In/Stock Out batch procedures.

`backend/sql/001_page_image_placements.sql` is a standalone, single-purpose
script for the image-placement table. `01_tables.sql` already creates that
table, so do **not** run the standalone script as well when following the
numbered sequence.

## Local setup

### Prerequisites

- Node.js 20.9 or later and npm.
- MySQL 8.x, or Docker Desktop with Docker Compose.
- MySQL Workbench is recommended for the SQL scripts and database inspection.
- Google/Facebook developer credentials only if you want to test those OAuth
  providers.

### 1. Clone and configure environment files

```powershell
git clone https://github.com/Minh2395/LyysStore.git
Set-Location LyysStore
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
```

Edit both copied files; keep them out of source control.

**Backend (`backend/.env`)**

- Set `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, and
  `MYSQL_DATABASE`.
- Set `MYSQL_ROOT_PASSWORD` when using the supplied Compose service.
- Keep `MYSQL_SYNCHRONIZE=true` for a local development database. Disable
  synchronization in production and manage schema changes explicitly.
- Set a unique `JWT_ACCESS_TOKEN_SECRET`.
- Configure SMTP values (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `MAIL_USER`,
  `MAIL_PASSWORD`) to send verification and invoice emails.
- `NEWS_RSS_URL` configures the news feed.

**Frontend (`frontend/.env.local`)**

- `NEXT_PUBLIC_BACKEND_URL` should point to the API, normally
  `http://localhost:8080`.
- Set a strong `AUTH_SECRET` and `AUTH_TRUST_HOST=true` for local Auth.js
  development.
- Fill in `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` and
  `FACEBOOK_CLIENT_ID` / `FACEBOOK_CLIENT_SECRET` to enable those providers.
- Set `NEXT_PUBLIC_SITE_URL` to the correct origin before deployment. Keep
  `SEO_INDEXING_ENABLED=false` for local and preview environments.
- VietQR, hosted MoMo, analytics, and search-engine verification values are
  optional; see the example file for their names.

`NEXT_PUBLIC_` values are embedded into the frontend build. Supply production
values when building the frontend image or deployment.

### 2. Install dependencies

Run these commands from the repository root:

```powershell
npm install
npm install --prefix frontend
npm install --prefix backend
```

### 3. Start MySQL

To use the provided MySQL 8.4 container, run from `backend` after configuring
`backend/.env`:

```powershell
Set-Location backend
docker compose up -d
Set-Location ..
```

The Compose file publishes MySQL on `127.0.0.1:3307` and initializes the
`lyys_store` database and user from the backend environment. Since the API runs
on the host, set `MYSQL_PORT=3307` in `backend/.env` when using this container.
For a locally installed MySQL server, use its configured port (commonly 3306)
and create the database/user specified in the same environment file.

## Database setup

Choose one of these database setup options. Stop the API before importing SQL.

### Restore the full database snapshot

In MySQL Workbench, open and execute `backend/lyysstore_backup.sql`. This dump
creates/restores the `lyys_store` database, including its tables, data, views,
triggers, and procedures. It contains `DROP TABLE` statements and replaces
existing table data, so use it only for a new database or one you intend to
overwrite. The snapshot already includes the numbered SQL objects; do not run
the numbered scripts afterward unless you are intentionally applying updates.
After the restore completes, start the API again.

### Build the schema from scratch

The provided backend example enables TypeORM synchronization for local
development. Start the API once after creating the database so TypeORM can
create the entity tables; stop it before applying the SQL scripts:

```powershell
npm run start:dev --prefix backend
```

Wait for the API to connect and TypeORM to finish synchronizing, then stop it
with `Ctrl+C`.

1. Connect to the `lyys_store` database.
2. Select it as the active schema.
3. Run `01_tables.sql`, `02_seed_pages.sql`, `03_views.sql`, `04_triggers.sql`,
   and `05_procedures.sql`, in that order. Use Workbench's script execution so
   `DELIMITER` blocks are processed as complete scripts.
4. Restart the API.

The numbered scripts rely on the base TypeORM tables already existing. For
production, do not depend on `MYSQL_SYNCHRONIZE`; prepare the base schema and
apply reviewed SQL/migrations as part of deployment.

## Run and validate

### Run both apps together

From the repository root:

```powershell
npm run dev
```

The root script launches the frontend and API in parallel. Alternatively, run
each command in a separate terminal:

```powershell
npm run start:dev --prefix backend
npm run dev --prefix frontend
```

- Storefront: <http://localhost:3000>
- API base: <http://localhost:8080/api/v1>
- MySQL (Docker): `localhost:3307`

### Useful checks

```powershell
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix backend run build
npm --prefix backend test
npm --prefix backend run test:e2e
```

## Production notes

- Build and run the frontend with `npm --prefix frontend run build` and
  `npm --prefix frontend run start`.
- Build and run the API with `npm --prefix backend run build` and
  `npm --prefix backend run start:prod`.
- The frontend and backend Dockerfiles are separate. The supplied
  `backend/docker-compose.yml` provisions only MySQL; it does not start either
  application.
- Use a managed MySQL instance or a secured database deployment, keep secrets
  out of images and Git, set `MYSQL_SYNCHRONIZE=false`, and apply schema changes
  deliberately.
- Configure the API's public origin and the frontend's canonical
  `NEXT_PUBLIC_SITE_URL` before enabling SEO indexing.

## License

This project is distributed under the [MIT License](LICENSE.md).

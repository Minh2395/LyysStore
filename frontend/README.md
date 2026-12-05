This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Production Docker image

Build from this directory, supplying the backend URL because public Next.js
environment variables are embedded at build time:

```bash
docker build \
  --build-arg NEXT_PUBLIC_BACKEND_URL=https://your-api.example.com \
  --build-arg NEXT_PUBLIC_SITE_URL=https://your-store.example.com \
  --build-arg SEO_INDEXING_ENABLED=true \
  -t lyys-frontend .
docker run --rm -e PORT=3000 -p 3000:3000 lyys-frontend
```

The container listens on `0.0.0.0` and uses the runtime `PORT` value. Vercel
deployments do not use the Dockerfile and continue to use normal Next.js
configuration.

## SEO and site environment

Set `NEXT_PUBLIC_SITE_URL` to the canonical production origin and
`SEO_INDEXING_ENABLED=true` for a public production deployment. Keep indexing
disabled for local or preview environments. Optional Google/Bing verification
tokens are server-side variables; analytics and Facebook IDs use the documented
`NEXT_PUBLIC_` variables in `.env.example`. Public `NEXT_PUBLIC_` values are
embedded in the frontend build, so provide them when building a Docker image or
configuring a Vercel build.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

# Web Deployment

This project can be deployed as two services:

- `apps/mobile`: Expo Web static site
- `apps/api`: NestJS API server

Supabase Auth and Supabase Postgres stay managed by Supabase.

## 1. API Service

Deploy `apps/api` to a Node hosting provider such as Render, Railway, Fly.io, or any service that can run a long-lived Node process.

Recommended settings:

```txt
Root directory: apps/api
Install command: pnpm install --frozen-lockfile
Build command: pnpm build
Start command: pnpm start:prod
```

Required environment variables:

```txt
PORT=3000
WEB_ORIGIN=https://your-web-domain.example
DATABASE_URL=postgresql://...
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=...
SUPABASE_JWT_SECRET=...
```

Notes:

- Use the Supabase Session pooler URL for `DATABASE_URL` if the direct database host is blocked.
- `WEB_ORIGIN` supports comma-separated origins, for example `https://app.example.com,https://preview.example.com`.
- `postinstall` runs `prisma generate` for API deployments.

## 2. Web App

Deploy `apps/mobile` to a static hosting provider such as Vercel, Netlify, Cloudflare Pages, or any static file host.

This repository includes a root `vercel.json`, so Vercel can build from the repository root.

Recommended settings:

```txt
Root directory: .
Install command: pnpm install --frozen-lockfile
Build command: pnpm build:mobile:web
Output directory: apps/mobile/dist
```

Required environment variables:

```txt
EXPO_PUBLIC_API_URL=https://your-api-domain.example
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```

## 3. Local Production Check

From the repository root:

```bash
pnpm build:api
pnpm build:mobile:web
```

The web build output is:

```txt
apps/mobile/dist
```

## 4. Current Local Ports

During local development in this workspace:

```txt
Mobile web: http://localhost:8081
API: http://localhost:3001
```

Because port `3000` is already occupied locally, `apps/mobile/.env` currently points to `http://localhost:3001`.

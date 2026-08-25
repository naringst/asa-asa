# asa-asa

`asa-asa`는 독서모임 모바일 앱입니다. 현재 단계에서는 앱 기획/도메인 세부사항보다 인프라와 기술 스택을 먼저 고정합니다.

## Architecture

```txt
asa-asa/
  apps/
    mobile/        # Expo React Native mobile app
    api/           # NestJS API server
  packages/
    shared/        # shared types and schemas
```

```txt
Expo Mobile App
        |
        | HTTPS API
        v
NestJS API
        |
        | Prisma
        v
Supabase Postgres
```

## Tech Stack

### Mobile

- Expo
- React Native
- TypeScript
- Expo Router
- React Query
- Supabase Auth client integration

### API

- NestJS
- TypeScript
- Prisma
- Supabase Auth token verification
- Supabase Postgres access through Prisma

### Database and Platform

- Supabase Postgres
- Supabase Auth
- Supabase Storage
- Supabase Realtime, if needed later

## Infrastructure Decisions

- Use a single monorepo for the mobile app, API server, and shared package.
- Keep business logic, authorization, validation, and notification workflows in NestJS.
- Use Supabase primarily as managed Postgres, Auth, Storage, and optional Realtime infrastructure.
- The mobile app should call the NestJS API for domain data instead of directly mutating database tables.
- Expo may use Supabase Auth directly for login/session handling, then pass the access token to NestJS.
- NestJS verifies Supabase access tokens before serving protected API routes.

## Package Layout

| Path | Purpose |
| --- | --- |
| `apps/mobile` | Expo mobile client |
| `apps/api` | NestJS backend API |
| `packages/shared` | Shared TypeScript types and schemas |
| `docs/product-plan.md` | MVP product plan |
| `docs/database-design.md` | MVP database design |

## Planning Documents

- [Product Plan](./docs/product-plan.md)
- [Database Design](./docs/database-design.md)
- [Web Deployment](./docs/deployment.md)

## Getting Started

Install dependencies from the repository root:

```bash
pnpm install
```

Run the mobile app:

```bash
pnpm dev:mobile
```

Run the API server:

```bash
pnpm dev:api
```

Build for web deployment:

```bash
pnpm build:api
pnpm build:mobile:web
```

## Environment

Create local env files from the examples:

```bash
cp apps/mobile/.env.example apps/mobile/.env
cp apps/api/.env.example apps/api/.env
```

Do not commit real Supabase keys or database credentials.

### Supabase Database URL

For local Prisma commands, prefer the Supabase **Session pooler** connection string if the direct database host is unreachable from your network.

The direct connection usually looks like:

```txt
postgresql://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres
```

The Session pooler connection usually looks like:

```txt
postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres
```

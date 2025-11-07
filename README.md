# flight-booker Monorepo

Simplified flight booking app.

## Tech
- Frontend: React 18 + TypeScript + Vite + Tailwind, Apollo Client, zustand, react-hook-form, dayjs
- Backend: Keystone 6 + Prisma + MySQL, GraphQL API
- Monorepo: npm workspaces

## Quick Start

1) Start MySQL in Docker:

```bash
docker compose up -d
```

2) API setup:

```bash
cd apps/api
npm i
npx prisma db push
npm run seed
npx keystone dev
# GraphQL: http://localhost:4000/api/graphql
# Admin UI: http://localhost:4000/keystone
```

3) Web app:

```bash
cd ../web
npm i
npm run dev
# http://localhost:5173
```

## Notes
- CORS is enabled for `http://localhost:5173`.
- Seed data includes Airports (RDU, JFK), one demo flight `FB101` (RDU → JFK in ~3 days, base fare 120 USD), and a seat map (rows 1–20, seats A–F). Rows 1–3 have +$50 price adjustment.
- Stripe keys are placeholders in `.env`. Payment is stubbed and can be skipped for MVP.

## Workspace Scripts
Run specific app scripts with workspace flags:

```bash
npm run dev -w apps/api
npm run dev -w apps/web
npm run seed -w apps/api
```



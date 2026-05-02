# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

- `api-server` (Express 5) — REST API at `/api`. Routes:
  - `POST /api/menu/analyze` — generates a grounded dish recommendation (web-search + OpenAI), then synchronously generates a photoreal dish image via `gpt-image-1` and persists both. Returns `MenuRecommendation`.
  - `POST /api/menu/ocr` — accepts `imageDataUrl` (base64 data URL of a menu photo), uses GPT-4.1 vision to extract structured menu text plus detected restaurant/cuisine.
  - `POST /api/menu/table` — accepts a menu + array of 2–8 diners (each with mood + optional dietary notes), returns one verbatim dish per diner plus one shared plate, validated against the menu.
  - `GET /api/menu/history` — last 10 recommendations.
  - `GET /api/menu/recommendations/:id` — single recommendation by id.
- `ghost-menu` (React + Vite + wouter) — mobile-first UI at `/`. Routes: `/` home (paste/snap menu, mood, optional restaurant/location/cuisine/dietary), `/table` (multi-diner table mode), `/history` (recent picks with image thumbnails), `/result/:id` (recommendation detail with AI dish image).
- DB: `recommendations` table (Drizzle) — includes `local_sources` (jsonb cited grounding) and `dish_image_data_url` (base64 PNG).
- OpenAI integration via `@workspace/integrations-openai-ai-server` (Replit AI proxy, no API key required).

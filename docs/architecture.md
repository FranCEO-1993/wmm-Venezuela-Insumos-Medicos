# Big Wave - Architecture

This document outlines the architecture for the Big Wave application, a multi-tenant platform for marine brokerages.

## 1. Core Principles

- **Multi-tenancy:** All data is strictly isolated at the database level by a `brokerage_id`.
- **Server-First:** We default to Next.js Server Components. Client Components (`"use client"`) are used only when interactivity (hooks, event handlers) is essential.
- **Server Actions for Mutations:** All data modifications (CUD) are handled by Server Actions. We do not use client-side `fetch` to API routes for mutations.
- **Schema-Driven:** Zod schemas are the single source of truth for data shapes and validation. TypeScript types are inferred from these schemas.
- **Service Layer Abstraction:** Application components do not directly interact with the database. Data access is encapsulated in `lib/queries` (reads) and `lib/actions` (writes).

## 2. Technology Stack

- **Framework:** Next.js 15+ (App Router)
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Clerk
- **UI:** Tailwind CSS 4 + shadcn/ui
- **Validation:** Zod

## 3. Directory Structure

- `src/app/`: Next.js App Router pages and API routes.
- `src/components/`: Reusable React components, organized by feature domain.
- `src/lib/supabase/`: Supabase client configuration (browser, server, admin).
- `src/lib/schemas/`: Zod schemas for all data models.
- `src/lib/actions/`: Server Actions for all CUD operations.
- `src/lib/queries/`: Functions for fetching data.
- `src/lib/hooks/`: Client-side React hooks for data fetching and state management.
- `src/lib/utils/`: Generic utility functions.
- `src/types/`: Auto-generated or manual TypeScript type definitions.
- `supabase/migrations/`: Database schema migrations.

## 4. Data Flow

1.  **UI Component:** A Server Component needs data.
2.  **Query Function:** It calls a function from `lib/queries/*.ts`.
3.  **Supabase Client:** The query function uses the server-side Supabase client (`lib/supabase/server.ts`) to fetch data.
4.  **RLS:** Postgres enforces Row-Level Security, ensuring the query only returns data for the user's `brokerage_id`.
5.  **Return:** Data is returned to the component for rendering.

## 5. Mutation Flow (Server Action)

1.  **UI Component:** A user action (e.g., form submission) on a Client Component triggers a Server Action.
2.  **Zod Schema:** The action's input is validated against a Zod schema from `lib/schemas/*.ts`.
3.  **Supabase Client:** The action uses the admin Supabase client (`lib/supabase/admin.ts`) to perform the mutation, as user permissions might not be sufficient for writes. The `brokerage_id` is always explicitly included.
4.  **Revalidation:** The action calls `revalidatePath` or `revalidateTag` to invalidate the Next.js cache, ensuring fresh data is fetched on subsequent requests.
5.  **Return:** The action returns a result (e.g., `{ success: true }` or `{ error: '...' }`).

## Roadmap

1.  **[COMPLETED]** Establish core architecture (`docs/architecture.md`).
2.  **[NEXT]** Set up base database schema: `brokerages`, `users`, `roles`.
3.  Set up Clerk authentication and JWT syncing with Supabase.
4.  Create the main app layout (sidebar, header).
5.  Implement the `contacts` feature module (schema, queries, actions, UI).
6.  Implement the `inventory` feature module.
7.  Implement the `deals` pipeline.

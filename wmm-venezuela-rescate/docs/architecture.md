# Big Wave - Architecture

This document outlines the architecture for the Big Wave application, a multi-tenant boat brokerage management platform.

## 1. Core Principles

- **Multi-tenancy:** All data is strictly isolated at the database level by a `brokerage_id`. Row-Level Security (RLS) is enforced on every table.
- **Server-First:** We default to Next.js Server Components. Client Components (`"use client"`) are used only when interactivity (hooks, event listeners) is required.
- **Actions for Mutations:** All data modifications (creates, updates, deletes) are handled exclusively through Next.js Server Actions. Client-side `fetch()` calls to API routes for mutations are prohibited.
- **Schema-Driven:** Zod schemas are the single source of truth for data shapes. TypeScript types are inferred from these schemas, ensuring consistency between validation, backend logic, and frontend components.
- **Component-Based UI:** The user interface is built with shadcn/ui components. New components are created only when existing library components are insufficient.

## 2. Tech Stack

- **Framework:** Next.js 15+ (App Router)
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Clerk
- **UI:** Tailwind CSS 4, shadcn/ui
- **Validation:** Zod
- **Deployment:** Vercel

## 3. Data Flow

1.  **Authentication:** A user signs in via Clerk. A Clerk JWT is generated.
2.  **Supabase Client:** On the server, a Supabase client is instantiated using the user's Clerk JWT.
3.  **RLS Enforcement:** The JWT is used by Supabase to identify the user and their `brokerage_id`. All subsequent queries from this client are automatically filtered by RLS policies based on that `brokerage_id`.
4.  **Data Fetching (Queries):**
    - Server Components call data query functions directly from `src/lib/queries/*.ts`.
    - These query functions use the server-side Supabase client to fetch data.
    - RLS ensures they only receive data for their brokerage.
5.  **Data Mutation (Actions):**
    - Client Components invoke Server Actions defined in `src/lib/actions/*.ts`.
    - Forms are validated using Zod schemas from `src/lib/schemas/*.ts`.
    - The Server Action uses the admin Supabase client to perform the mutation, always including a `brokerage_id` in the `WHERE` clause for updates/deletes or as a column value for inserts.

## 4. Directory Structure

- `src/app/`: Next.js App Router. Thin routes, minimal logic.
- `src/components/`: Reusable React components.
  - `ui/`: Unmodified shadcn/ui components.
  - `forms/`, `deals/`, etc.: Application-specific components.
- `src/lib/`: Core application logic.
  - `actions/`: Server Actions for mutations.
  - `queries/`: Server-side data fetching functions.
  - `schemas/`: Zod validation schemas.
  - `supabase/`: Supabase client initializers.
  - `utils/`: Pure helper functions.
- `supabase/migrations/`: Database schema changes.

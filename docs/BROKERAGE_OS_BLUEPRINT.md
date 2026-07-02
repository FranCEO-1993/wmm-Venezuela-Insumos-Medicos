# Big Wave - Brokerage OS Blueprint

This document outlines the development roadmap for the Big Wave application, a marine brokerage operating system.

## Phase 1: Core Data Models

The foundation of the application is the data model. We will start by defining the core entities. Each will have a corresponding Supabase table, Zod schema, and basic CRUD server actions.

**Execution Order:**
1.  `brokerages`
2.  `users` (with roles)
3.  `contacts`
4.  `inventory` (boats)
5.  `deals`

### 1. Brokerages

-   **Schema:** `src/lib/schemas/brokerage.ts`
-   **Migration:** `supabase/migrations/<timestamp>_create_brokerages.sql`
-   **Fields:** `id`, `name`, `created_at`
-   **RLS:** Scoped to user's brokerage affiliation.

### 2. Users & Roles

-   **Schema:** `src/lib/schemas/user.ts`
-   **Migration:** `supabase/migrations/<timestamp>_create_users_and_roles.sql`
-   **Fields:** `id` (references `auth.users`), `brokerage_id` (references `brokerages`), `role` (enum: `owner`, `admin`, `broker`, `viewer`)
-   **RLS:** Users can only see others within their own brokerage.

### 3. Contacts

-   **Schema:** `src/lib/schemas/contact.ts`
-   **Migration:** `supabase/migrations/<timestamp>_create_contacts.sql`
-   **Fields:** `id`, `brokerage_id`, `first_name`, `last_name`, `email`, `phone`
-   **RLS:** Scoped to `brokerage_id`.

### 4. Inventory

-   **Schema:** `src/lib/schemas/inventory.ts`
-   **Migration:** `supabase/migrations/<timestamp>_create_inventory.sql`
-   **Fields:** `id`, `brokerage_id`, `make`, `model`, `year`, `length_ft`, `price_cents`, `status` (enum: `available`, `under_contract`, `sold`), `photos`, `specs` (jsonb)
-   **RLS:** Scoped to `brokerage_id`.

### 5. Deals

-   **Schema:** `src/lib/schemas/deal.ts`
-   **Migration:** `supabase/migrations/<timestamp>_create_deals.sql`
-   **Fields:** `id`, `brokerage_id`, `contact_id`, `inventory_id`, `stage` (enum: `lead`, `quote`, `deposit`, `contract`, `sea_trial`, `pdi`, `delivery`), `value_cents`
-   **RLS:** Scoped to `brokerage_id`.

## Phase 2: UI Components & Views

Once the data models are in place, we will build the UI components for each.

1.  **Layout:** App shell, sidebar, navigation.
2.  **Contacts:** List, create, edit views.
3.  **Inventory:** Grid/list view, detail page, create/edit forms.
4.  **Deals:** Kanban-style pipeline view.

## Phase 3: Business Logic

-   Deal stage transitions.
-   Notifications.
-   Reporting and dashboards.

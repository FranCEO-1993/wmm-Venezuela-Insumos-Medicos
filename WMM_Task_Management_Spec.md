# WMM Task Management Specification

This document outlines the classification system for tasks within the Web My Money (WMM) ecosystem.

## Classification Fields

-   **Client:** The end-customer or internal WMM entity this task is for.
-   **Context:** The application or repository the task belongs to (e.g., `wmm-hub`, `influ-campaigns`).
-   **Domain:** The area of expertise involved (e.g., `Frontend`, `Backend`, `DevOps`, `Data`).
-   **Work Type:** The nature of the work being done (e.g., `Feature`, `Bugfix`, `Refactor`, `Chore`, `Research`).

## Classification Rules

### Client

-   If the task is for an external client, use their name (e.g., `Elevia`, `Red Social Club`).
-   If the task is internal, use `WMM`.

### Context

-   Match the task to a known WMM application context.
-   Examples:
    -   `wmm-hub`: The central WMM platform.
    -   `finance-hr`: Financial and HR systems.
    -   `influ-campaigns`: Influencer campaign management.
    -   `eback*`: Tasks related to the eback client.
    -   `elivia*`: Tasks related to the Elevia client.
    -   `redsoclub*`: Tasks related to the Red Social Club client.
    -   `wmm-venezuela-rescate`: Venezuela Rescate specific application.

### Domain

-   `Frontend`: UI/UX, React components, Next.js pages, Tailwind CSS.
-   `Backend`: API endpoints, database schema, server-side logic, Supabase functions.
-   `DevOps`: CI/CD, Vercel, infrastructure, monitoring, environment variables.
-   `Data`: Database migrations, data analysis, reporting.
-   `Project Management`: Task creation, planning, documentation.

### Work Type

-   `Feature`: New functionality.
-   `Bugfix`: Correcting an error.
-   `Refactor`: Improving code structure without changing behavior.
-   `Chore`: Routine maintenance, dependency updates.
-   `Research`: Investigating a problem or a new technology.

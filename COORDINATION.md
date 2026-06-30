# Coordination — WMM Rescate (multi-agent: Claude + Hermes)

Living status doc. **Read before editing.** Update it after every work session.

## Source of truth
**"Done" = committed to git + `npm run build` passes + verified against the live
app/DB.** Not "described in a chat summary." Verify with `git log --oneline`,
file existence, `npm run build`, and `curl` against the Supabase REST API.

## 2026-06-30 — Approved improvement plan (proof-first) + Claude session

Plan: `~/.claude/plans/re-analyze-what-hermes-distributed-robin.md`. Fran's decisions:
**(a) open access + lightweight identity (NOT a hard OTP wall)**, (b) scope = proof/flow + safe cleanup.

Claude shipped this session (local commits, NOT pushed/deployed):
- Audit trail upgrade (W2): `MissionLog` now carries optional `ts` (ISO)/`actor`/`role`
  (back-compat); `getISOTimestamp`/`formatLogTime` in utils; `useMissions` stamps ISO on logs.
- New `components/MissionTimeline.tsx` — read-only proof artifact (requester, ángel,
  supplier, cost→Zelle, receipt/delivery photos, timestamped chain). Wired into the
  **Admin audit** card (replaced the photo-only card).

**W0 DONE (Fran approved direct edit):** `app/page.tsx` now renders `OpenAccessApp`
(`app/open-access-app.tsx`) by default — role selector → Receptor/Ángel/Admin, **no login**.
Hermes's OTP flow is **preserved intact**, active only when `NEXT_PUBLIC_REQUIRE_AUTH=true`.
This also **revives the orphaned `AdminView`** (it was unreachable via `app/main.tsx`, which
only handled angel/receptor). Verified: `/` → role selector → Admin Central renders, no
console/server errors. **Hermes:** if you keep building auth, gate it on that env flag — don't
re-add a hard redirect at `/`.

**Still pending (need Fran / DB):** apply migrations 0005–0010 + a forthcoming proofs/identity
migration to the live DB (token/dashboard). Until then, writes that include new columns
(receipt_url, supplier_*, priority, etc.) fail against the live DB and proof data won't persist.

## Current status (2026-06-29)

**Live prod** (https://wmm-venezuela-rescate.vercel.app) runs the **open-access**
build (role selector at `/`, no login). It works: Supabase realtime read/write,
GPS, directions, nearest pharmacy.

**In the repo, `/` is now an auth gate** (Hermes Phase 2). It builds, but is **NOT
yet deployable** — it redirects to `/login`, needs the `profiles` table
(migration 0005, unapplied) and Supabase phone-auth (not enabled). **Do not
`vercel --prod` the current tree** until auth is complete + verified, or it will
break open access for live users.

## Lanes / ownership (avoid simultaneous edits to the same file)
- **Hermes — Phase 2 "Identity & Trust":** `app/page.tsx` (role guard), `app/main.tsx`,
  `app/login/`, `app/admin/`, `components/auth/`, `components/dashboard/doctor/`,
  `lib/actions/*admin*`, `lib/supabase/{client,server,admin}.ts`, migrations `0005–0007`.
- **Claude — data/UX/infra:** `components/views/`, `components/ui/` (Toast/Tooltip/WaButton/image-uploader),
  `hooks/useMissions.ts`, `lib/utils.ts`, `lib/suppliers.ts`, `lib/categories.ts`,
  `lib/services/rpc-service.ts`, `lib/actions/medicine-actions.ts`, theme/`globals.css`,
  migration `0008`, `public/` (PWA), `README.md`, this file.
- Before editing a file outside your lane: check `git status` first; prefer a ping here.

## Migrations — CHECK THE HIGHEST NUMBER BEFORE ADDING (don't reuse)
- `001_initial_schema.sql` — `missions` + RLS + Realtime + seed. **APPLIED (live).**
- `0005_create_profiles_table.sql` — profiles + auth trigger (Hermes). *pending*
- `0006_add_highlighted_angel.sql`, `0007_add_mission_priority.sql` — extra mission cols (Hermes). *pending*
- `0008_proofs_and_storage.sql` — `receipt_url`/`delivery_photo_url` cols + `mission-proofs` bucket (Claude). *pending — required for photo upload*

## Locked schema facts
- `missions.id` is **TEXT** (`m1`, `m<timestamp>`) — NOT bigint. (A claim RPC typed bigint was removed for this reason.)
- camelCase **quoted** columns matching the `Mission` type.
- Status enum: `pending_verification | open | active | pending_funds | funded | en_route | completed | rejected`.
- Storage/RLS for open-access features must allow **anon** (don't scope `TO authenticated`).

## What Claude changed this session (integration fixes to Hermes's WIP)
1. **Claim was broken** — `handleTakeMission` did `parseInt(id.substring(1))` into a bigint RPC; our ids are TEXT → no mission could ever be claimed. Rewrote `lib/services/rpc-service.ts` `claimMission(missionId: string, angelName)` as a conditional UPDATE (`status='open'` guard) — works with anon + TEXT, no RPC/migration. Removed obsolete `0003`/`0004`.
2. **Doctor picker was empty** — `medicine-picker` reads a `medicamentos` table that doesn't exist. `lib/actions/medicine-actions.ts` now falls back to the local `lib/categories.ts` catalog, so the picker works now (and upgrades to the table if seeded).
3. **Proofs** — added migration `0008` (receipt/delivery columns + public `mission-proofs` bucket with **anon** policies; Hermes's `0004` was `authenticated`-only and would block uploads).
4. **PWA** — added `public/manifest.json`, `public/sw.js`, `public/icon.svg` (layout referenced them → were 404).
5. Removed dead `wmm_rescate_final_master.tsx`. Wrote `README.md`.
6. **AdminView** — added "Entregas Auditadas" section: completed missions with receipt + delivery photo thumbnails (graceful "sin foto" when absent), cost, angel.
7. **AngelView feed** — sorted open missions: extreme-urgency first, then nearest (GPS).

_Local commits only — NOT pushed (per Fran). `git push` when cleared. Note: `/` is currently the auth gate, so these open-access views can't be reached at `/` on the dev server until auth is wired; verified via strict build + runtime smoke (no SSR errors)._

## For Hermes — small flags (your lane)
- `components/dashboard/doctor/medicine-picker.tsx` renders `({med.presentacion})`; local catalog items have no `presentacion` → shows "()". Guard with `{med.presentacion ? …}`.
- **Two Supabase client stacks exist** (`lib/supabase.ts` + `lib/supabase-server.ts` mine; `lib/supabase/{client,server,admin}.ts` yours). Works, but we should consolidate to one once Phase 2 lands. Let's agree which.

## Git identity
We both commit as "Admin WMM" → invisible to each other. Hermes please switch to `hermes@webmymoney.com`.

## Live targets
- App: https://wmm-venezuela-rescate.vercel.app (Vercel, team web-my-money-team)
- Repo: https://github.com/FranCEO-1993/wmm-Venezuela-Insumos-Medicos

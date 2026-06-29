# Coordination — WMM Rescate (multi-agent)

Two agents work on this repo (Claude + Hermes). To avoid clobbering each other:

## Source of truth
**"Done" means committed to git + `npm run build` passes + verified against the
live app/DB.** Not "described in a chat summary." Anyone can verify with:
`git log --oneline`, file existence, `npm run build`, and `curl` against the
Supabase REST API.

## Locked architecture (do not fork without agreement)
- Flat App-Router structure: `app/`, `components/ui`, `components/views`, `hooks/`, `lib/`.
- Data layer: `hooks/useMissions.ts` + `lib/supabase.ts` (`getSupabaseBrowser`). No `context/AppContext`, no `lib/services/*`, no `lib/supabase/client.ts` fork.
- **No auth** (open access, per Fran). No `profiles` table, no `angel_id`/login.
- UI: Tailwind utility classes + light "clinical" theme. shadcn is NOT installed.

## Locked Supabase schema (live: project `fpewxgtlxsqwwvexjslb`)
- Table `missions`, **camelCase quoted columns** matching the `Mission` type
  (`extremeUrgency`, `contactName`, `angelName`, `angelZelle`, …).
- Status enum: `pending_verification | open | active | pending_funds | funded | en_route | completed | rejected`.
- New tables/buckets = a **numbered migration** in `supabase/migrations/` + push. Never invent tables in prose.

## Ownership (avoid simultaneous edits to the same file)
- **Claude:** `components/`, `hooks/`, `lib/` (UI, data hook, utils), theme.
- **Hermes:** `supabase/` (migrations, seeds), and any net-new feature modules agreed here first.
- Before editing: `git pull` / `git status`. Commit small, labeled commits.

## Git identity
Use distinct authors so commits are attributable
(Claude commits via CI; Hermes should use `hermes@webmymoney.com`).

## Live targets
- App: https://wmm-venezuela-rescate.vercel.app (Vercel, team web-my-money-team)
- Repo: https://github.com/FranCEO-1993/wmm-Venezuela-Insumos-Medicos
